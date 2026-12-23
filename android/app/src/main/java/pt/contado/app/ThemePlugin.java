package pt.contado.app;

import android.graphics.Color;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Pinta as zonas por trás das barras do sistema com a cor de fundo do tema escolhido na app. */
@CapacitorPlugin(name = "Theme")
public class ThemePlugin extends Plugin {

    @PluginMethod
    public void setBackground(PluginCall call) {
        int color = Color.parseColor(call.getString("color", "#f3f5fa"));
        getActivity().runOnUiThread(() -> {
            getActivity().getWindow().getDecorView().setBackgroundColor(color);
            call.resolve();
        });
    }
}
