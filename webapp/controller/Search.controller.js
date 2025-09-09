sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/UIComponent",
    "sap/ui/export/Spreadsheet",
    "sap/ui/table/Column",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/MessageBox",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], function (e, t, a, r, i, o, s, n, l) {
    "use strict";
    return e.extend("com.bosch.rb1m.le.cparam.controller.Search", {
        onInit: function () {
            this._oComponent = this.getOwnerComponent();
            this._oRouter = this._oComponent.getRouter();
           // debugger;
            this._oModelParamSearch = this._oComponent.getModel("LE_U_CP_PARAM_SEARCH");
            this._oModelParamSearch.setSizeLimit(10000);
            this._oModelSearchPage = this._oComponent.getModel("SearchPage");
            this._oModelMetadata = this._oComponent.getModel("Metadata");
            this._oModelSearchResult = this._oComponent.getModel("SearchResult");
            this._oI18n = this._oComponent.getModel("i18n").getResourceBundle();
            this._oModelSearchPage.setData({
                TotalCount: 0,
                Skip: 8,
                bEnableNext: false,
                bEnablePrev: false,
                TotalPages: 0,
                CurrentPage: 0,
                bNavigationBusy: false,
                bDataFound: false,
                RowCount: 12
            });
            this._oUIResultTable = this.byId("idResultTable");
            this._oUIResultTable.bindRows("SearchResult>/");
            this._aFixedColumn = [
                {
                    id: "SHIPPINGPOINT",
                    name: this._oI18n.getText("labelShippingPoint")
                }, {
                    id: "CUSTSHIPPINGPROFILE",
                    name: this._oI18n.getText("labelCustShippingProfile")
                }, {
                    id: "SHIPTOPARTY",
                    name: this._oI18n.getText("labelShipToParty")
                }
            ];
            this._fnBuildTableColumns()
        },
        _fnBuildTableColumns: function (e, t) {
            if (e) {
                this._oModelMetadata.read("/Qualifier", {
                    urlParameters: "$orderby=DisplayOrder",
                    filters: e,
                    success: function (e) {
                        this._aQualifier = e.results;
                        this._fnBuildTable(this._aQualifier);
                        if (t) {
                            this._fnExecuteSearch()
                        }
                    }.bind(this),
                    error: function (e) {
                        s.show(e.statusText !== "" ? e.statusText : e.message)
                    }
                })
            } else {
                this._fnBuildTable([])
            }
        },
        _fnBuildTable: function (e) {
            this._oUIResultTable.destroyColumns();
            for (var t = 0; t < this._aFixedColumn.length; t++) {
                var a = "{SearchResult>" + this._aFixedColumn[t].id + "}";
                var s = new r({
                    width: "10em",
                    label: new i(
                        {text: this._aFixedColumn[t].name, tooltip: this._aFixedColumn[t].name}
                    ),
                    template: new o(
                        {text: a, wrapping: false, renderWhitespace: false, maxLines: 1}
                    )
                });
                this._oUIResultTable.addColumn(s)
            }
            e.forEach(function (e) {
                a = "{SearchResult>" + e.QualifierID + "}";
                s = new sap.ui.table.Column({
                    width: "10em",
                    label: new sap.m.Label(
                        {text: e.QualifierText, tooltip: e.QualifierText}
                    ),
                    template: new sap.m.Text(
                        {text: a}
                    )
                });
                this._oUIResultTable.addColumn(s)
            }.bind(this))
        },
        onSearch: function (e) {
            var t = e.getSource();
            this._aFilter = t.getFilters();
            var a = t.getFilters(["AreaOfUsage"]);
            if (!jQuery.sap.equal(this._aFilterAreaOfUsage, a)) {
                this._aFilterAreaOfUsage = a;
                this._fnBuildTableColumns(this._aFilterAreaOfUsage, true)
            } else {
                this._fnExecuteSearch()
            }
        },
        onPrev: function (e) {
            this._fnExecuteSearch("B")
        },
        onNext: function (e) {
            this._fnExecuteSearch("F")
        },
        _fnExecuteSearch: function (e) {
            var t = this._fnGetSkipCount(e);
            var a = this._oModelSearchPage.getProperty("/RowCount");
            var r = "$orderby=ShippingPoint,CustShippingProfile,ShipToParty&$inlinecount=allpages&$expand=to_ParamValue&$top=" + a + "&$skip=" + t;
            this._oModelSearchPage.setProperty("/bNavigationBusy", true);
            this._oModelParamSearch.read("/ValueKey", {
                filters: this._aFilter,
                urlParameters: r,
                success: function (e, r) {
                    this._oModelSearchPage.setProperty("/TotalCount", e.__count);
                    var i = 0;
                    var o = 0;
                    if (e.__count > 0) {
                        i = Math.ceil(e.__count / a);
                        o = t / a + 1;
                        this._oModelSearchPage.setProperty("/bDataFound", true)
                    } else {
                        this._oModelSearchPage.setProperty("/bDataFound", false)
                    }
                    this._oModelSearchPage.setProperty("/CurrentPage", o);
                    this._oModelSearchPage.setProperty("/TotalPages", i);
                    var s = false,
                        n = false;
                    if (i > o) {
                        s = true
                    } else {
                        s = false
                    }
                    if (o <= 1) {
                        n = false
                    } else {
                        n = true
                    }
                    this._oModelSearchPage.setProperty("/bEnableNext", s);
                    this._oModelSearchPage.setProperty("/bEnablePrev", n);
                    this._oModelSearchPage.refresh(true);
                    var l = [];
                    l = this._fnTransformData(e.results);
                    this._oModelSearchResult.setData(l);
                    this._oModelSearchPage.setProperty("/bNavigationBusy", false)
                }.bind(this),
                error: function (e) {
                    s.show(e.statusText !== "" ? e.statusText : e.message)
                }.bind(this)
            })
        },
        _fnTransformData: function (e, t) {
            var a = [];
            e.forEach(function (e) {
                var r = {};
                r.CUSTSHIPPINGPROFILE = e.CustShippingProfile;
                r.SHIPPINGPOINT = e.ShippingPoint;
                r.SHIPTOPARTY = e.ShipToParty;
                r.GROUPID = e.GroupID;
                var i = e.to_ParamValue.results;
                for (var o = 0; o < i.length; o++) {
                    if (i[o].QualValueText !== "") {
                        r[i[o].QualifierID] = "(" + i[o].QualValue + ") " + i[o].QualValueText
                    } else {
                        var s = this._fnGetQualifierProperty(i[o].QualifierID);
                        r[i[o].QualifierID] = this._fnFormatData(i[o].QualValue, s, t)
                    }
                }
                a.push(r)
            }.bind(this));
            return a
        },
        _fnGetQualifierProperty: function (e) {
            var t = this._aQualifier.length;
            while (t--) {
                if (this._aQualifier[t].QualifierID === e) {
                    return this._aQualifier[t]
                }
            }
            return {}
        },
        _fnFormatData: function (e, t, a) {
            switch (t.QualDataType) {
                case "B":
                    if (e === "Y") {
                        e = this._oI18n.getText("yes")
                    } else {
                        e = this._oI18n.getText("no")
                    }
                    break;
                case "D":
                    if (e !== "") {
                        var r = sap.ui.core.format.DateFormat.getDateInstance({format: "yMMMd"});
                        e = r.format(new Date(e.substr(0, 4), e.substr(4, 2), e.substr(6, 2)))
                    }
                    break;
                case "T":
                    if (e !== "") {
                        e = e.substr(0, 2) + ":" + e.substr(2, 2) + ":" + e.substr(4, 2)
                    }
                    break;
                case "S":
                    if (! a) {
                        var i = e.split(/\r?\n/g);
                        if (i.length > 0) {
                            e = i[0]
                        }
                        if (e.length > 30 || i.length > 1) {
                            e = e.slice(0, 30) + "..."
                        }
                    }
                    break;
                default:
            }
            return e
        },
        _fnGetSkipCount: function (e) {
            var t = this._oModelSearchPage.getProperty("/");
            var a = 0;
            switch (e) {
                case "F":
                    if (t.TotalPages > t.CurrentPage) {
                        a = t.CurrentPage * t.RowCount
                    }
                    break;
                case "B":
                    if (t.CurrentPage > 1) {
                        a = (t.CurrentPage - 2) * t.RowCount
                    }
                    break;
                case undefined: a = 0;
                    break;
                default:
                    if (t.CurrentPage > 1) {
                        a = (t.CurrentPage - 1) * t.RowCount
                    }
            }
            return a
        },
        onDisplayDetails: function (e) {
            var t = e.getParameter("row").getBindingContext("SearchResult").getProperty("CUSTSHIPPINGPROFILE"),
                a = e.getParameter("row").getBindingContext("SearchResult").getProperty("SHIPPINGPOINT"),
                r = e.getParameter("row").getBindingContext("SearchResult").getProperty("SHIPTOPARTY"),
                i = e.getParameter("row").getBindingContext("SearchResult").getProperty("GROUPID");
            var o = this._oModelParamSearch.createKey("/ValueKey", {
                ShippingPoint: a,
                CustShippingProfile: t,
                ShipToParty: r
            }) + "/$count";
            this._oModelParamSearch.read(o, {
                success: function (e, o) {
                    this._oRouter.navTo("Object", {
                        groupID: i,
                        "?query": {
                            Mode: "D",
                            CustShippingProfile: t,
                            ShippingPoint: a,
                            ShipToParty: r
                        }
                    })
                }.bind(this),
                error: function (e) {
                    if (e.statusCode === "404") {
                        s.error(this._oI18n.getText("operationDisplayF"))
                    } else {
                        s.error(e.statusText !== "" ? e.statusText : e.message)
                    }
                }.bind(this)
            })
        },
        onCreate: function (e) {
            this._oRouter.navTo("Object", {
                groupID: e.getSource().getKey(),
                "?query": {
                    Mode: "C"
                }
            })
        },
        onExport: function (e) {
            this._fnExportExcel()
        },
        _fnExportExcel: function () {
            this._oModelParamSearch.read("/ValueKey", {
                filters: this._aFilter,
                urlParameters: "$orderby=ShippingPoint,CustShippingProfile,ShipToParty&$expand=to_ParamValue&$top=10000&$skip=0",
                success: function (e, t) {
                    var a = e.results;
                    var r = [];
                    r = this._fnTransformData(a, true);
                    this._fnExportData(r)
                }.bind(this),
                error: function (e) {
                    s.show(e.statusText !== "" ? e.statusText : e.message)
                }.bind(this)
            })
        },
        _fnExportData: function (e) {
            var t = this._fnBuildExcelColumnList();
            var r = {
                workbook: {
                    columns: t
                },
                dataSource: e,
                fileName: "Parameter.xlsx",
                worker: false
            };
            var i = new a(r);
            i.build(). finally(function () {
                i.destroy()
            })
        },
        _fnBuildExcelColumnList: function () {
            var e = [
                {
                    label: this._oI18n.getText("labelShippingPoint"),
                    property: "SHIPPINGPOINT"
                }, {
                    label: this._oI18n.getText("labelCustShippingProfile"),
                    property: "CUSTSHIPPINGPROFILE"
                }, {
                    label: this._oI18n.getText("labelShipToParty"),
                    property: "SHIPTOPARTY"
                }
            ];
            this._aQualifier.forEach(function (t) {
                e.push({label: t.QualifierText, property: t.QualifierID})
            });
            return e
        },
        onAfterRendering: function () {
            document.title = this._oI18n.getText("title")
        }
    })
});
