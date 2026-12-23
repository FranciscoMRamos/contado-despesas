package pt.contado.app;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Recebe da app os textos a mostrar no widget e pede ao Android para o colocar no ecrã principal. */
@CapacitorPlugin(name = "Widget")
public class WidgetPlugin extends Plugin {

    @PluginMethod
    public void update(PluginCall call) {
        ExpenseWidget.store(
            getContext(),
            call.getString("month", ""),
            call.getString("total", ""),
            call.getString("empty", ""),
            call.getString("label", ""),
            call.getString("emptyLabel", "")
        );
        ExpenseWidget.refresh(getContext());
        call.resolve();
    }

    @PluginMethod
    public void pin(PluginCall call) {
        AppWidgetManager manager = AppWidgetManager.getInstance(getContext());
        boolean supported =
            manager.isRequestPinAppWidgetSupported() &&
            manager.requestPinAppWidget(new ComponentName(getContext(), ExpenseWidget.class), null, null);
        call.resolve(new JSObject().put("supported", supported));
    }
}
