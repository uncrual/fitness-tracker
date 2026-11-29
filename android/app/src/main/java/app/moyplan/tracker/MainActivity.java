package app.moyplan.tracker;

import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Свой плагин: обновление приложения изнутри (UpdaterPlugin)
        registerPlugin(UpdaterPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
