package id.puntengas.app;

import android.os.Bundle;
import android.view.WindowManager;
import android.webkit.WebView;

import androidx.activity.OnBackPressedCallback;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;

import com.getcapacitor.BridgeActivity;

// Layar penuh tanpa bilah sistem, layar tidak meredup selama main, suara berhenti saat aplikasi ditinggal,
// dan tombol kembali membuka setelan dulu, bukan langsung keluar.
public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        layarPenuh();
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                WebView w = tampilan();
                if (w == null) { moveTaskToBack(true); return; }
                w.evaluateJavascript("window.tombolKembali ? window.tombolKembali() : false", hasil -> {
                    if (!"true".equals(hasil)) moveTaskToBack(true);
                });
            }
        });
    }

    @Override
    public void onPause() {
        kirim("window.jedaGame && window.jedaGame(true)");
        super.onPause();
    }

    @Override
    public void onResume() {
        super.onResume();
        kirim("window.jedaGame && window.jedaGame(false)");
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) layarPenuh();
    }

    private WebView tampilan() {
        return getBridge() == null ? null : getBridge().getWebView();
    }

    private void kirim(String js) {
        WebView w = tampilan();
        if (w != null) w.evaluateJavascript(js, null);
    }

    private void layarPenuh() {
        WindowInsetsControllerCompat c = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        c.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        c.hide(WindowInsetsCompat.Type.systemBars());
    }
}
