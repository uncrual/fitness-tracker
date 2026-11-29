package app.moyplan.tracker;

import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageInstaller;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;

import androidx.core.content.ContextCompat;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.BufferedInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/**
 * Обновление приложения изнутри: скачать APK новой версии и передать его установщику Android.
 * Android покажет окно «Обновить приложение?» (на Android 12+ после первого такого обновления
 * может ставить и без вопроса). Данные приложения при обновлении сохраняются.
 *
 * Из JS: Capacitor.Plugins.Updater
 *   canInstall()               → { allowed }  разрешено ли «Моему плану» устанавливать приложения
 *   openInstallSettings()      → открыть настройку «Установка неизвестных приложений» для «Моего плана»
 *   downloadAndInstall({url})  → скачать и запустить установку; события:
 *     "progress" { done, total, percent }
 *     "status"   { status: "confirm" | "success" | "failed", message }
 */
@CapacitorPlugin(name = "Updater")
public class UpdaterPlugin extends Plugin {
    private static final String ACTION = "app.moyplan.tracker.UPDATE_STATUS";
    private BroadcastReceiver receiver;
    private volatile boolean busy = false;

    @Override
    public void load() {
        // старый скачанный файл больше не нужен
        //noinspection ResultOfMethodCallIgnored
        new File(getContext().getCacheDir(), "updates/update.apk").delete();
    }

    @PluginMethod
    public void canInstall(PluginCall call) {
        JSObject r = new JSObject();
        r.put("allowed", getContext().getPackageManager().canRequestPackageInstalls());
        call.resolve(r);
    }

    @PluginMethod
    public void openInstallSettings(PluginCall call) {
        Intent i = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getContext().getPackageName()));
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(i);
        call.resolve();
    }

    @PluginMethod
    public void downloadAndInstall(PluginCall call) {
        String url = call.getString("url");
        if (url == null || !url.startsWith("https://")) { call.reject("Нужна https-ссылка на APK"); return; }
        if (busy) { call.reject("Обновление уже скачивается"); return; }
        busy = true;
        new Thread(() -> {
            try {
                File apk = download(url);
                install(apk);
                call.resolve();
            } catch (Exception e) {
                call.reject(e.getMessage() != null ? e.getMessage() : e.toString());
            } finally {
                busy = false;
            }
        }).start();
    }

    /** Скачать файл; GitHub отдаёт его через перенаправление на свой файловый сервер. */
    private File download(String src) throws IOException {
        File dir = new File(getContext().getCacheDir(), "updates");
        if (!dir.exists() && !dir.mkdirs()) throw new IOException("Нет места для загрузки");
        File out = new File(dir, "update.apk");
        URL u = new URL(src);
        HttpURLConnection c = null;
        try {
            for (int hop = 0; ; hop++) {
                if (hop > 5) throw new IOException("Слишком много перенаправлений");
                c = (HttpURLConnection) u.openConnection();
                c.setInstanceFollowRedirects(false);
                c.setConnectTimeout(15000);
                c.setReadTimeout(30000);
                c.setRequestProperty("User-Agent", "MoyPlan");
                int code = c.getResponseCode();
                if (code >= 300 && code < 400) {
                    String loc = c.getHeaderField("Location");
                    c.disconnect();
                    c = null;
                    if (loc == null) throw new IOException("Пустое перенаправление");
                    u = new URL(u, loc);
                    if (!"https".equals(u.getProtocol())) throw new IOException("Небезопасная ссылка на файл");
                    continue;
                }
                if (code != 200) throw new IOException("Сервер ответил " + code);
                break;
            }
            long total = c.getContentLengthLong();
            try (InputStream in = new BufferedInputStream(c.getInputStream()); OutputStream os = new FileOutputStream(out)) {
                byte[] buf = new byte[64 * 1024];
                long done = 0;
                int n, lastPct = -2;
                while ((n = in.read(buf)) > 0) {
                    os.write(buf, 0, n);
                    done += n;
                    int pct = total > 0 ? (int) (done * 100 / total) : -1;
                    if (pct != lastPct) {
                        lastPct = pct;
                        JSObject p = new JSObject();
                        p.put("done", done);
                        p.put("total", total);
                        p.put("percent", pct);
                        notifyListeners("progress", p);
                    }
                }
            }
            if (total > 0 && out.length() != total) throw new IOException("Файл скачался не полностью");
            return out;
        } finally {
            if (c != null) c.disconnect();
        }
    }

    /** Передать APK установщику Android (PackageInstaller). */
    private void install(File apk) throws IOException {
        Context ctx = getContext();
        PackageInstaller pi = ctx.getPackageManager().getPackageInstaller();
        PackageInstaller.SessionParams params = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        params.setAppPackageName(ctx.getPackageName());
        // Android 12+: обновлять без вопроса, если система это позволяет (иначе всё равно спросит)
        if (Build.VERSION.SDK_INT >= 31) params.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
        int id = pi.createSession(params);
        PackageInstaller.Session s = pi.openSession(id);
        try {
            try (InputStream in = new FileInputStream(apk); OutputStream os = s.openWrite("update.apk", 0, apk.length())) {
                byte[] buf = new byte[64 * 1024];
                int n;
                while ((n = in.read(buf)) > 0) os.write(buf, 0, n);
                s.fsync(os);
            }
            registerReceiverOnce();
            Intent i = new Intent(ACTION).setPackage(ctx.getPackageName());
            int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
            PendingIntent pend = PendingIntent.getBroadcast(ctx, id, i, flags);
            s.commit(pend.getIntentSender());
            s.close();
        } catch (IOException | RuntimeException e) {
            s.abandon();
            throw e;
        }
    }

    private void registerReceiverOnce() {
        if (receiver != null) return;
        receiver = new BroadcastReceiver() {
            @Override
            public void onReceive(Context c, Intent intent) {
                int status = intent.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
                if (status == PackageInstaller.STATUS_PENDING_USER_ACTION) {
                    // Android просит подтверждение — показываем его окно
                    Intent confirm = Build.VERSION.SDK_INT >= 33
                        ? intent.getParcelableExtra(Intent.EXTRA_INTENT, Intent.class)
                        : legacyIntentExtra(intent);
                    if (confirm != null) {
                        confirm.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                        c.startActivity(confirm);
                    }
                    emit("confirm", null);
                } else if (status == PackageInstaller.STATUS_SUCCESS) {
                    emit("success", null);
                } else {
                    emit("failed", intent.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE));
                }
            }
        };
        ContextCompat.registerReceiver(getContext(), receiver, new IntentFilter(ACTION), ContextCompat.RECEIVER_NOT_EXPORTED);
    }

    @SuppressWarnings("deprecation")
    private static Intent legacyIntentExtra(Intent intent) {
        return intent.getParcelableExtra(Intent.EXTRA_INTENT);
    }

    private void emit(String status, String message) {
        JSObject r = new JSObject();
        r.put("status", status);
        if (message != null) r.put("message", message);
        notifyListeners("status", r);
    }

    @Override
    protected void handleOnDestroy() {
        if (receiver != null) {
            try { getContext().unregisterReceiver(receiver); } catch (Exception ignored) { }
            receiver = null;
        }
    }
}
