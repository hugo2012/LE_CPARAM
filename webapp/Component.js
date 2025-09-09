sap.ui.define([
    "sap/ui/core/UIComponent", "sap/ui/Device", "com/bosch/rb1m/le/cparam/model/models"
], function (e, t, i) {
    "use strict";
    return e.extend("com.bosch.rb1m.le.cparam.Component", {
        metadata: {
            manifest: "json"
        },
        init: function () {
            e.prototype.init.apply(this, arguments);
            this.getRouter().initialize();
            this.setModel(i.createDeviceModel(), "device")
        }
    })
});
