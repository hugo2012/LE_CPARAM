function initModel() {
    var a = "/sap/opu/odata/rb1m/LE_U_CP_PARAM_SEARCH/";
    var e = new sap.ui.model.odata.ODataModel(a, true);
    sap.ui.getCore().setModel(e)
}
