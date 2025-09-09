sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/table/Column",
    "sap/m/SearchField",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/core/UIComponent",
    "sap/ui/core/routing/History",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/m/MessagePopover",
    "sap/m/MessageItem",
    "sap/ui/core/Core",
    "sap/ui/core/Element",
    "sap/ui/core/library",
    "sap/ui/core/message/Message",
    "sap/m/Input",
    "sap/m/Label",
    "sap/m/Text",
    "sap/m/TextArea",
    "sap/ui/layout/form/SimpleForm"
], function (e, t, i, a, s, r, o, n, l, u, h, f, d, p, c, g, _, m, b, I, P) {
    "use strict";
    var T = c.MessageType;
    return e.extend("com.bosch.rb1m.le.cparam.controller.Object", {
        onInit: function () {
            this._oComponent = this.getOwnerComponent();
            this._oRouter = o.getRouterFor(this);
            this._oRouter.getRoute("Object").attachPatternMatched(this.onRouteMatched, this);
            this._oModelMetadata = this._oComponent.getModel("Metadata");
            this._oModelSearchResult = this._oComponent.getModel("SearchResult");
            this._oModelParameter = this._oComponent.getModel("Parameter");
            this.oModelObjectPageSettings = new sap.ui.model.json.JSONModel({bShowNullParam: false, bShowNullParamOption: true});
            this.oView.setModel(this.oModelObjectPageSettings, "ObjectPageSettings");
            this._oI18n = this._oComponent.getModel("i18n").getResourceBundle();
            this._oKeyForm = this.byId("idKeyForm");
            this._oTab = this.byId("idTabContainer");
            this._oMessageManager = d.getMessageManager();
            this._oMessageManager.removeAllMessages();
            this._oMessageManager.registerObject(this.oView.byId("idObjectPage"), true);
            this.oView.setModel(this._oMessageManager.getMessageModel(), "message");
            this._fnCreateMessagePopover()
        },
        _fnCreateMessagePopover: function () {
            var e = this;
            this._oMP = new h({
                activeTitlePress: function (t) {
                    var i = t.getParameter("item"),
                        a = e.getView().byId("idObjectPage"),
                        s = i.getBindingContext("message").getObject(),
                        r = p.registry.get(s.getControlId());
                    if (r) {
                        a.scrollToElement(r.getDomRef(), 200, [0, -100]);
                        setTimeout(function () {
                            r.focus()
                        }, 300)
                    }
                },
                items: {
                    path: "message>/",
                    template: new f(
                        {
                            title: "{message>message}",
                            subtitle: "{message>additionalText}",
                            groupName: {
                                parts: [
                                    {
                                        path: "message>target"
                                    }
                                ],
                                formatter: function (e) {
                                    return this._fnGetGroupName(e)
                                }.bind(this)
                            },
                            activeTitle: {
                                parts: [
                                    {
                                        path: "message>controlIds"
                                    }
                                ],
                                formatter: this.isPositionable
                            },
                            type: "{message>type}",
                            description: "{message>message}"
                        }
                    )
                },
                groupItems: true
            });
            this.getView().byId("messagePopoverBtn").addDependent(this._oMP);
            var t = this.getView().byId("messagePopoverBtn");
            this._oMP.getBinding("items").attachChange(function (e) {
                this._oMP.navigateBack();
                t.setType(this.buttonTypeFormatter());
                t.setIcon(this.buttonIconFormatter());
                t.setText(this.highestSeverityMessages())
            }.bind(this))
        },
        _fnGetGroupName: function (e) {
            if (e) {
                e = e.slice(1);
                e = this.fnGetFieldGroupName(e)
            }
            return e
        },
        fnGetFieldGroupName: function (e) {
            var t = this.fnGetQualifierMetadata(e);
            if (typeof t.AreaOfUsageText !== "undefined") {
                return t.AreaOfUsageText
            } else {
                return "Access Key"
            }
        },
        isPositionable: function (e) {
            return e ? true : true
        },
        buttonTypeFormatter: function () {
            var e;
            var t = this._oMessageManager.getMessageModel().getData();
            t.forEach(function (t) {
                switch (t.type) {
                    case "Error": e = "Negative";
                        break;
                    case "Warning": e = e !== "Negative" ? "Critical" : e;
                        break;
                    case "Success": e = e !== "Negative" && e !== "Critical" ? "Success" : e;
                        break;
                    default: e = ! e ? "Neutral" : e;
                        break
                }
            });
            return e
        },
        highestSeverityMessages: function () {
            var e = this.buttonTypeFormatter();
            var t;
            switch (e) {
                case "Negative": t = "Error";
                    break;
                case "Critical": t = "Warning";
                    break;
                case "Success": t = "Success";
                    break;
                default: t = ! t ? "Information" : t;
                    break
            }
            return this._oMessageManager.getMessageModel().getData().reduce(function (e, i) {
                return i.type === t ? ++ e : e
            }, 0) || ""
        },
        buttonIconFormatter: function () {
            var e;
            var t = this._oMessageManager.getMessageModel().getData();
            t.forEach(function (t) {
                switch (t.type) {
                    case "Error": e = "sap-icon://error";
                        break;
                    case "Warning": e = e !== "sap-icon://error" ? "sap-icon://alert" : e;
                        break;
                    case "Success": e = "sap-icon://error" && e !== "sap-icon://alert" ? "sap-icon://sys-enter-2" : e;
                        break;
                    default: e = ! e ? "sap-icon://information" : e;
                        break
                }
            });
            return e
        },
        onMessagePopoverPress: function (e) {
            this._oMP.toggle(e.getSource())
        },
        onRouteMatched: function (e) {
            this._oMessageManager.removeAllMessages();
            this._fnHandleButton("");
            this._urlArgs = e.getParameter("arguments");
            this._mode = this._urlArgs["?query"].Mode;
            if (this._mode !== "C") {
                this._custShippingProfile = this._urlArgs["?query"].CustShippingProfile;
                this._shippingPoint = this._urlArgs["?query"].ShippingPoint;
                this._shipToParty = this._urlArgs["?query"].ShipToParty
            } else {
                this._custShippingProfile = "";
                this._shippingPoint = "";
                this._shipToParty = ""
            }
            this._fnBuildUI()
        },
        _fnReadParameterData: function () {
            this.getView().setBusy(true);
            var e = this._fnGetRecordValuePath();
            this._oModelParameter.read(e, {
                urlParameters: "$expand=to_ParamValue",
                success: function (e) {
                    this._aQualfierValue = e.to_ParamValue.results;
                    this._fnODataToUI(this._aQualfierValue, e.ShippingPointName, e.ShipToPartyName, e.CspDescription);
                    this.getView().setBusy(false)
                }.bind(this),
                error: function (e) {
                    this.getView().setBusy(false);
                    l.show(e.statusText !== "" ? e.statusText : e.message)
                }.bind(this)
            });
            this._fnHandleButton(this._mode)
        },
        _fnODataToUI: function (e, t, i, a) {
            var s = this._fnBuildFormDataJson(this._aGroupQualifierList);
            s.T_CUSTSHIPPINGPROFILE = a;
            s.T_SHIPPINGPOINT = t;
            s.T_SHIPTOPARTY = i;
            e.forEach(function (e) {
                var t = this._aGroupQualifierList.filter(function (t) {
                    return t.QualifierID === e.QualifierID
                });
                if (t.length > 0) {
                    var i = t[0];
                    if (i.HasValueList === true) {
                        var a = "T_" + e.QualifierID;
                        s[a] = e.QualValueText
                    }
                    s[e.QualifierID] = e.QualValue
                }
            }.bind(this));
            this._oModelFormData.setProperty("/", s)
        },
        _fnGetRecordValuePath: function () {
            return this._oModelParameter.createKey("/ValueKey", {
                ShippingPoint: this._shippingPoint,
                CustShippingProfile: this._custShippingProfile,
                ShipToParty: this._shipToParty
            })
        },
        _fnBuildUI: function () {
            this.getView().setBusy(true);
            var e = this._oModelMetadata.createKey("/ParamGroup", {GroupID: this._urlArgs.groupID});
            this._oModelMetadata.read(e, {
                urlParameters: "$expand=to_GroupKey,to_GroupQualifier",
                success: function (e) {
                    this.getView().setBusy(false);
                    this._aGroupQualifierList = e.to_GroupQualifier.results;
                    this._aGroupKey = e.to_GroupKey.results;
                    var i = this._fnBuildFormDataJson(this._aGroupQualifierList);
                    this.getView().setModel(new t(i), "FormData");
                    this._oModelFormData = this.getView().getModel("FormData");
                    this._oKeyForm.setModel(this._oModelFormData);
                    this._fnSortQualifier();
                    this._aGroupQualifier = this._fnFormatGroupQualifier();
                    this.getView().setModel(new t(this._aGroupQualifier), "GroupQualifier");
                    this._oModelGroupQualifier = this.getView().getModel("GroupQualifier");
                    this._fnBuildFormKey();
                    if (this._mode !== "C") {
                        this._fnReadParameterData()
                    }
                    this._fnHandleButton(this._mode)
                }.bind(this),
                error: function (e) {
                    this.getView().setBusy(true);
                    l.show(e.statusText !== "" ? e.statusText : e.message)
                }.bind(this)
            })
        },
        _fnBuildFormAreaOfUsage: function (e) {
            var t = e.getKey();
            var i = this._fnReadGroupQualifier(t);
            if (i.bFormBuild) {
                if (i.FormEditMode === this._mode) {
                    return
                }
                var a = e.getContent();
                if (a.length > 0) {
                    var s = a[0];
                    s.destroyContent()
                }
            } else {
                s = new P({layout: "ColumnLayout", columnsM: 1, columnsL: 2, columnsXL: 2});
                e.addContent(s);
                i.bFormBuild = true
            } i.FormEditMode = this._mode;
            this._fnAddQualFieldsToForm(s, i.Qualifier)
        },
        _fnAddQualFieldsToForm: function (e, t) {
                    for (var i = 0; i < t.length; i++) {
                    if (this._mode === "C" || this._mode === "E") {
                            var a = new sap.m.Label({text: t[i].QualifierText});
                            e.addContent(a);
                            var s = "{FormData>/" + t[i].QualifierID + "}";
                            var r = this._fnGetQualInputID(t[i].QualifierID);
                            switch (t[i].QualDataType) {
                                case "B":
                                    var o = new sap.m.SegmentedButton({id: r, selectedKey: s});
                                    var n = new sap.m.SegmentedButtonItem({text: this._oI18n.getText("no"), key: "N"});
                                    o.addItem(n);
                                    n = new sap.m.SegmentedButtonItem({text: "-", key: " "});
                                    o.addItem(n);
                                    n = new sap.m.SegmentedButtonItem({text: this._oI18n.getText("yes"), key: "Y"});
                                    o.addItem(n);
                                    e.addContent(o);
                                    break;
                                case "N":
                                    if (t[i].HasValueList === true) {
                                        var l = "{FormData>/T_" + t[i].QualifierID + "}";
                                        var u = new sap.m.Input({
                                            id: r,
                                            required: t[i].Mandatory,
                                            description: l,
                                            value: s,
                                            maxLength: t[i].DataTypeLength,
                                            showValueHelp: t[i].HasValueList,
                                            liveChange: function (e) {
                                                this._fnValidateNumber(e);
                                                this._fnSetFieldDescription(e)
                                            }.bind(this),
                                            submit: function (e) {}.bind(this),
                                            valueHelpRequest: function (e) {
                                                this.onValueHelp(e)
                                            }.bind(this)
                                        })
                                    } else {
                                        u = new sap.m.Input({
                                            id: r,
                                            required: t[i].Mandatory,
                                            maxLength: t[i].DataTypeLength,
                                            liveChange: function (e) {
                                                this._fnValidateNumber(e)
                                            }.bind(this),
                                            submit: function (e) {}.bind(this),
                                            value: s
                                        })
                                    } e.addContent(u);
                                    break;
                                case "S":
                                    if (t[i].HasValueList === true) {
                                        l = "{FormData>/T_" + t[i].QualifierID + "}";
                                        u = new sap.m.Input({
                                            id: r,
                                            required: t[i].Mandatory,
                                            maxLength: t[i].DataTypeLength,
                                            description: l,
                                            type: "Text",
                                            value: s,
                                            showValueHelp: t[i].HasValueList,
                                            liveChange: function (e) {
                                                this._fnSetFieldDescription(e)
                                            }.bind(this),
                                            submit: function (e) {}.bind(this),
                                            valueHelpRequest: function (e) {
                                                this.onValueHelp(e)
                                            }.bind(this)
                                        })
                                    } else {
                                        if (t[i].DataTypeLength<=30){u=new _({id:r, required:t[i].Mandatory, maxLength:t[i].DataTypeLength, submit:function(e){}.bind(this), type:"Text", value:s})}else{u=new I({id:r, required:t[i].Mandatory, maxLength:t[i].DataTypeLength, value:s})}}e.addContent(u);break;case"D":u=new sap.m.DatePicker({id:r, required:t[i].Mandatory, value:s, valueFormat:"yyyyMMdd"});e.addContent(u);break;case"T":u=new sap.m.TimePicker({id:r, required:t[i].Mandatory, value:s, support2400:true, valueFormat:"HHmmss", displayFormat:"HH:mm:ss"});e.addContent(u);break}}else{s="FormData> /"+t[i].QualifierID;l="FormData>/T_ "+t[i].QualifierID;a=new sap.m.Label({text:t[i].QualifierText,visible:{parts:[{path:s},{path:" ObjectPageSettings > /bShowNullParam"},{value:t[i].QualDataType}],formatter:function(e,t,i){if(t){return true}else{if(i==="B"&&(e===" "||e==="")){return false}else{return e!==""}}}.bind(this)}});e.addContent(a);var h=new sap.m.Text({text:{parts:[{path:s},{path:l},{value:t[i].QualDataType}],formatter:function(e,t,i){return this._fnParamValueFormatter(e,t,i)}.bind(this)},visible:{parts:[{path:s},{path:"ObjectPageSettings>/bShowNullParam"},{value:t[i].QualDataType}],formatter:function(e,t,i){if(t){return true}else{if(i==="B"&&(e===" "||e==="")){return false}else{return e!==""}}}.bind(this)}});e.addContent(h)}}},_fnSetFieldDescription:function(e){e.getSource().setDescription("")},_fnGetQualInputID:function(e){return"Q_"+e},_fnParamValueFormatter:function(e,t,i){if(typeof t!=="undefined"&&t!==""){return"("+e+") "+t}switch(i){case"B":switch(e){case"Y":e=this._oI18n.getText("yes");break;case"N":e=this._oI18n.getText("no");break;default:e=""}break;case"D":if(e!==""){var a=sap.ui.core.format.DateFormat.getDateInstance({format:"yMMMd"});e=a.format(new Date(e.substr(0,4),e.substr(4,2),e.substr(6,2)))}break;case"T":if(e!==""){e=e.substr(0,2)+":"+e.substr(2,2)+":"+e.substr(4,2)}break;default:}return e},_fnValidateNumber:function(e){var t=e.getSource().getValue();var i=t.replace(/\D / g, "") 
                                        
                                        e.getSource().setValue(i)
                                    },
                                    _fnReadGroupQualifier:
                                    function (e) {
                                        var t = this._aGroupQualifier.length;
                                        while (t--) {
                                            if (this._aGroupQualifier[t].AreaOfUsage === e) {
                                                return this._aGroupQualifier[t]
                                            }
                                        }
                                        return {}
                                    },
                                    _fnFormatGroupQualifier:
                                    function () {
                                        var e = [];
                                        var t;
                                        this._aGroupQualifierList.forEach(function (i) {
                                            if (t !== i.AreaOfUsage) {
                                                t = i.AreaOfUsage;
                                                var a = {
                                                    AreaOfUsage: i.AreaOfUsage,
                                                    AreaOfUsageText: i.AreaOfUsageText,
                                                    DisplayOrder: i.AreaDisplayOrder,
                                                    bFormBuild: false,
                                                    FormEditMode: this._mode,
                                                    Qualifier: []
                                                };
                                                e.push(a)
                                            } else {
                                                var s = e.length - 1;
                                                a = e[s]
                                            } a.Qualifier.push(i)
                                        }.bind(this));
                                        e.sort(function (e, t) {
                                            return e.DisplayOrder<t.DisplayOrder?-1:e.DisplayOrder>t.DisplayOrder ? 1 : 0
                                        });
                                        return e
                                    },
                                    _fnSortQualifier:
                                    function () {
                                        this._aGroupQualifierList.sort(function (e, t) {
                                            var i = e.AreaOfUsage.toLowerCase();
                                            var a = t.AreaOfUsage.toLowerCase();
                                            if (i === a) {
                                                return e.DisplayOrder<t.DisplayOrder?-1:e.DisplayOrder>t.DisplayOrder ? 1 : 0
                                            } else {
                                                return i < a ? -1 : 1
                                            }
                                        })
                                    },
                                    _fnCreateKeyField:
                                    function (e, t) {
                                        if (this._mode === "C") {
                                            var i = new _({
                                                id: e,
                                                required: true,
                                                showValueHelp: true,
                                                maxLength: t,
                                                value: "{/" + e + "}",
                                                description: "{/T_" + e + "}",
                                                liveChange: function (e) {
                                                    this._fnSetFieldDescription(e)
                                                }.bind(this),
                                                valueHelpRequest: function (e) {
                                                    this.onValueHelp(e)
                                                }.bind(this)
                                            })
                                        } else {
                                            i = new b({
                                                text: {
                                                    parts: [
                                                        {
                                                            path: "/" + e
                                                        }, {
                                                            path: "/T_" + e
                                                        }
                                                    ],
                                                    formatter: function (e, t) {
                                                        return this._fnParamKeyFormatter(e, t)
                                                    }.bind(this)
                                                }
                                            })
                                        }
                                        return i
                                    },
                                    _fnBuildFormKey:
                                    function () {
                                        this._oKeyForm.destroyContent();
                                        for (var e = 0; this._aGroupKey.length > e; e++) {
                                            switch (this._aGroupKey[e].GroupKeyField) {
                                                case "SHIPPINGPOINT":
                                                    var t = this._fnCreateKeyField("SHIPPINGPOINT", 4);
                                                    break;
                                                case "CUSTSHIPPINGPROFILE":
                                                    var i = this._fnCreateKeyField("CUSTSHIPPINGPROFILE", 10);
                                                    break;
                                                case "SHIPTOPARTY":
                                                    var a = this._fnCreateKeyField("SHIPTOPARTY", 10);
                                                    break
                                            }
                                        }
                                        if (t) {
                                            this._oKeyForm.addContent(new m({text: this._oI18n.getText("labelShippingPoint"), tooltip: this._oI18n.getText("labelShippingPoint")}));
                                            this._oKeyForm.addContent(t)
                                        }
                                        if (i) {
                                            this._oKeyForm.addContent(new m({text: this._oI18n.getText("labelCustShippingProfile"), tooltip: this._oI18n.getText("labelCustShippingProfile")}));
                                            this._oKeyForm.addContent(i)
                                        }
                                        if (a) {
                                            this._oKeyForm.addContent(new m({text: this._oI18n.getText("labelShipToParty"), tooltip: this._oI18n.getText("labelShipToParty")}));
                                            this._oKeyForm.addContent(a)
                                        }
                                    },
                                    _fnParamKeyFormatter:
                                    function (e, t) {
                                        if (typeof t !== "undefined" && t !== "") {
                                            return "(" + e + ") " + t
                                        }
                                        return e
                                    },
                                    _fnBuildFormDataJson:
                                    function (e) {
                                        var t = {
                                            CUSTSHIPPINGPROFILE: this._custShippingProfile,
                                            SHIPPINGPOINT: this._shippingPoint,
                                            SHIPTOPARTY: this._shipToParty,
                                            T_CUSTSHIPPINGPROFILE: "",
                                            T_SHIPPINGPOINT: "",
                                            T_SHIPTOPARTY: ""
                                        };
                                        e.forEach(function (e) {
                                            var i = e.QualifierID;
                                            switch (e.QualDataType) {
                                                case "B": t[i] = " ";
                                                    break;
                                                default: t[i] = "";
                                                    if (e.HasValueList && (e.QualDataType === "S" || e.QualDataType === "N")) {
                                                        var a = "T_" + i;
                                                        t[a] = ""
                                                    }
                                            }
                                        });
                                        return t
                                    },
                                    _fnHandleButton:
                                    function (e) {
                                        switch (e) {
                                            case "C":
                                                this.byId("tbHeader").setVisible(false);
                                                this.byId("tbBottom").setVisible(true);
                                                this.byId("btnSave").setVisible(true);
                                                this.byId("btnCancel").setVisible(true);
                                                this.byId("btnSave").setText(this._oI18n.getText("btnTextCreate"));
                                                this.byId("btnSave").setTooltip(this._oI18n.getText("btnTextCreate"));
                                                this.oModelObjectPageSettings.setProperty("/bShowNullParamOption", false);
                                                break;
                                            case "E":
                                                this.byId("tbHeader").setVisible(true);
                                                this.byId("tbBottom").setVisible(true);
                                                this.byId("btnSave").setText("Save");
                                                this.byId("btnEdit").setVisible(false);
                                                this.byId("btnCopy").setVisible(false);
                                                this.byId("btnSave").setVisible(true);
                                                this.byId("btnCancel").setVisible(true);
                                                this.oModelObjectPageSettings.setProperty("/bShowNullParamOption", false);
                                                break;
                                            case "D":
                                                this.byId("tbHeader").setVisible(true);
                                                this.byId("tbBottom").setVisible(true);
                                                this.byId("btnSave").setVisible(false);
                                                this.byId("btnCancel").setVisible(false);
                                                this.byId("btnEdit").setVisible(true);
                                                this.byId("btnCopy").setVisible(true);
                                                this.oModelObjectPageSettings.setProperty("/bShowNullParamOption", true);
                                                break;
                                            default:
                                                this.byId("tbHeader").setVisible(false);
                                                this.byId("tbBottom").setVisible(false);
                                                this.oModelObjectPageSettings.setProperty("/bShowNullParamOption", false)
                                        }
                                    },
                                    onTabSelect:
                                    function (e) {
                                        this._oTabSelectedItem = e.getParameter("item");
                                        if (this._oTabSelectedItem) {
                                            this._fnBuildFormAreaOfUsage(this._oTabSelectedItem)
                                        }
                                    },
                                    onNavBack:
                                    function () {
                                        if (this.fnIsDataChaged()) {
                                            l.confirm(this._oI18n.getText("confirmMsgCancel"), {
                                                onClose: function (e) {
                                                    if (e === l.Action.OK) {
                                                        this._fnBack()
                                                    }
                                                }.bind(this)
                                            })
                                        } else {
                                            this._fnBack()
                                        }
                                    },
                                    _fnCleanUp:
                                    function () {
                                        this._oKeyForm.destroyContent();
                                        this._oTab.destroyItems()
                                    },
                                    _fnDestroyDynamicForms:
                                    function () {
                                        var e = this._oTab.getItems();
                                        var t = e.length;
                                        while (t--) {
                                            var i = e[t];
                                            i.destroyContent()
                                        }
                                    },
                                    onEdit:
                                    function () {
                                        this._mode = "E";
                                        this._fnReadParameterData();
                                        if (this._oTabSelectedItem) {
                                            this._fnBuildFormAreaOfUsage(this._oTabSelectedItem)
                                        }
                                        this._fnHandleButton(this._mode)
                                    },
                                    onCopy:
                                    function () {
                                        this._mode = "C";
                                        this._fnBuildFormKey();
                                        this._fnReadParameterData();
                                        if (this._oTabSelectedItem) {
                                            this._fnBuildFormAreaOfUsage(this._oTabSelectedItem)
                                        }
                                        this._fnHandleButton(this._mode)
                                    },
                                    onDelete:
                                    function () {
                                        l.confirm(this._oI18n.getText("confirmMsgDeletion"), {
                                            onClose: function (e) {
                                                if (e === l.Action.OK) {
                                                    var t = this._fnGetRecordValuePath();
                                                    this.getView().setBusy(true);
                                                    this._oModelParameter.remove(t, {
                                                        success: function () {
                                                            this.getView().setBusy(false);
                                                            u.show(this._oI18n.getText("operationDeletionS"));
                                                            this._fnBack()
                                                        }.bind(this),
                                                        error: function (e) {
                                                            this.getView().setBusy(false);
                                                            u.show(this._oI18n.getText("operationDeletionF"));
                                                            var t = JSON.parse(e.responseText).error.innererror.errordetails;
                                                            this._fnMapMessage(t)
                                                        }.bind(this)
                                                    })
                                                } else {
                                                    u.show(this._oI18n.getText("operationDeletionC"), {duration: 500})
                                                }
                                            }.bind(this)
                                        })
                                    },
                                    onCancel:
                                    function () {
                                        if (this.fnIsDataChaged()) {
                                            l.confirm(this._oI18n.getText("confirmMsgCancel"), {
                                                onClose: function (e) {
                                                    if (e === l.Action.OK) {
                                                        this._fnCancel()
                                                    }
                                                }.bind(this)
                                            })
                                        } else {
                                            this._fnCancel()
                                        }
                                    },
                                    _fnCancel:
                                    function () {
                                        this._oMessageManager.removeAllMessages();
                                        switch (this._mode) {
                                            case "C":
                                                this._fnBack();
                                                break;
                                            case "E":
                                                this._mode = "D";
                                                this._fnReadParameterData();
                                                if (this._oTabSelectedItem) {
                                                    this._fnBuildFormAreaOfUsage(this._oTabSelectedItem)
                                                }
                                                this._fnHandleButton(this._mode);
                                                break
                                        }
                                    },
                                    onSave:
                                    function () {
                                        this._oMessageManager.removeAllMessages();
                                        this._oModelParameter.resetChanges();
                                        var e = this._oModelFormData.getProperty("/");
                                        if (this._fnCheckInput(e)) {
                                            return
                                        }
                                        this._fnSave(e)
                                    },
                                    _fnSave:
                                    function (e) {
                                        var t = this._fnPrepareQualifierData(e);
                                        switch (this._mode) {
                                            case "C":
                                                var i = {
                                                    CustShippingProfile: e.CUSTSHIPPINGPROFILE.trim(),
                                                    ShippingPoint: e.SHIPPINGPOINT.trim(),
                                                    ShipToParty: e.SHIPTOPARTY.trim(),
                                                    GroupID: this._urlArgs.groupID.trim(),
                                                    to_ParamValue: t
                                                };
                                                this.getView().setBusy(true);
                                                this._oModelParameter.create("/ValueKey", i, {
                                                    success: function (t) {
                                                        this.getView().setBusy(false);
                                                        u.show(this._oI18n.getText("operationCreationS"));
                                                        this._mode = "E";
                                                        this._custShippingProfile = e.CUSTSHIPPINGPROFILE;
                                                        this._shippingPoint = e.SHIPPINGPOINT;
                                                        this._shipToParty = e.SHIPTOPARTY;
                                                        this._fnBuildFormKey();
                                                        this._fnCancel()
                                                    }.bind(this),
                                                    error: function (e) {
                                                        this.getView().setBusy(false);
                                                        u.show(this._oI18n.getText("operationCreationF"));
                                                        var t = JSON.parse(e.responseText).error.innererror.errordetails;
                                                        t = this._fnFilterMessage(t);
                                                        this._fnMapMessage(t)
                                                    }.bind(this)
                                                });
                                                break;
                                            case "E":
                                                if (t.length > 0) {
                                                    this._oModelParameter.setDeferredGroups(["editGroup"]);
                                                    this._oModelParameter.setUseBatch(true);
                                                    t.forEach(function (e) {
                                                        var t = this._oModelParameter.createKey("/Value", {
                                                            CustShippingProfile: e.Data.CustShippingProfile,
                                                            ShippingPoint: e.Data.ShippingPoint,
                                                            ShipToParty: e.Data.ShipToParty,
                                                            QualifierID: e.Data.QualifierID
                                                        });
                                                        var i = this._fnGetRecordValuePath();
                                                        switch (e.Operation) {
                                                            case "I":
                                                                var a = i + "/to_ParamValue";
                                                                this._oModelParameter.create(a, e.Data, {groupId: "editGroup"});
                                                                break;
                                                            case "U":
                                                                this._oModelParameter.update(t, e.Data, {groupId: "editGroup"});
                                                                break;
                                                            case "D":
                                                                this._oModelParameter.remove(t, {groupId: "editGroup"});
                                                                break
                                                        }
                                                    }.bind(this));
                                                    this.getView().setBusy(true);
                                                    this._oModelParameter.submitChanges({
                                                        groupId: "editGroup",
                                                        success: function (e, t) {
                                                            this.getView().setBusy(false);
                                                            if (e.__batchResponses.length > 0 && typeof e.__batchResponses[0].response !== "undefined" && e.__batchResponses[0].response.statusCode > 299) {
                                                                var i = JSON.parse(e.__batchResponses[0].response.body).error.innererror.errordetails;
                                                                this._fnMapMessage(i);
                                                                u.show(this._oI18n.getText("operationUpdationF"));
                                                                return
                                                            }
                                                            this._fnReadParameterData();
                                                            this._fnCancel();
                                                            u.show(this._oI18n.getText("operationUpdationS"))
                                                        }.bind(this),
                                                        error: function (e) {
                                                            this.getView().setBusy(false);
                                                            u.show(this._oI18n.getText("operationUpdationF"))
                                                        }.bind(this)
                                                    })
                                                } else {
                                                    l.information(this._oI18n.getText("operationSaveNoChange"))
                                                }
                                                break
                                        }
                                    },
                                    _fnFilterMessage:
                                    function (e) {
                                        for (var t = 0; e.length > t; t++) {
                                            if (e[t].code === "CSP_ENTITY_CHECK/007") {
                                                return [e[t]]
                                            }
                                        }
                                        return e
                                    },
                                    _fnMapMessage:
                                    function (e) {
                                        this._oMessageManager.removeAllMessages();
                                        e.forEach(function (e) {
                                            var t = "";
                                            switch (e.target) {
                                                case "ShippingPoint": t = "SHIPPINGPOINT";
                                                    break;
                                                case "CustShippingProfile": t = "CUSTSHIPPINGPROFILE";
                                                    break;
                                                case "ShipToParty": t = "SHIPTOPARTY";
                                                    break;
                                                case "QualValue":
                                                    var i = e.message.split(":");
                                                    if (i.length > 1) {
                                                        t = i[0];
                                                        e.message = i[1]
                                                    }
                                                    break;
                                                default:
                                                    if (e.code === "SADL_ENTITY_RUNTIME/005") {
                                                        e.message = this._oI18n.getText("msgRecordChanged")
                                                    }
                                                    if (typeof e.target !== "undefined" && e.target.startsWith("to_ParamValue")) {
                                                        i = e.target.split(",");
                                                        i.forEach(function (e) {
                                                            if (e.startsWith("QualifierID=")) {
                                                                var i = e.split("'");
                                                                if (i.length > 1) {
                                                                    t = i[1]
                                                                }
                                                            }
                                                        })
                                                    }
                                            }
                                            this._fnReportMessage(t, e.message, T.Error)
                                        }.bind(this))
                                    },
                                    _fnPrepareQualifierData:
                                    function (e) {
                                        var t = [];
                                        this._aGroupQualifierList.forEach(function (i) {
                                            var a = e[i.QualifierID].trim();
                                            var s = {
                                                CustShippingProfile: e.CUSTSHIPPINGPROFILE.trim(),
                                                ShippingPoint: e.SHIPPINGPOINT.trim(),
                                                ShipToParty: e.SHIPTOPARTY.trim(),
                                                QualifierID: i.QualifierID,
                                                QualValue: a
                                            };
                                            var r = "";
                                            switch (this._mode) {
                                                case "C":
                                                    if (a !== "") {
                                                        r = "I"
                                                    }
                                                    break;
                                                case "E":
                                                    var o = this._fnGetOldRecord(this._aQualfierValue, i.QualifierID);
                                                    if (o) {
                                                        if (o.QualValue !== a) {
                                                            if (a === "") {
                                                                r = "D"
                                                            } else {
                                                                r = "U"
                                                            }
                                                        }
                                                    } else {
                                                        if (a !== "") {
                                                            r = "I"
                                                        }
                                                    }
                                                    break
                                            }
                                            if (r !== "") {
                                                if (this._mode === "C") {
                                                    t.push(s)
                                                } else {
                                                    var n = {
                                                        Data: s,
                                                        Operation: r
                                                    };
                                                    t.push(n)
                                                }
                                            }
                                        }.bind(this));
                                        return t
                                    },
                                    fnIsDataChaged:
                                    function () {
                                        var e = false;
                                        switch (this._mode) {
                                            case "C":
                                                var t = this._oModelFormData.getProperty("/");
                                                if (this._fnPrepareQualifierData(t).length > 0 || t.CUSTSHIPPINGPROFILE !== "" || t.SHIPPINGPOINT !== "" || t.SHIPTOPARTY !== "") {
                                                    e = true
                                                }
                                                break;
                                            case "E":
                                                if (this._fnPrepareQualifierData(this._oModelFormData.getProperty("/")).length > 0) {
                                                    e = true;
                                                    break
                                                }
                                        }
                                        return e
                                    },
                                    _fnGetOldRecord:
                                    function (e, t) {
                                        if (e) {
                                            var i = e.length;
                                            while (i--) {
                                                if (e[i].QualifierID === t) {
                                                    return e[i]
                                                }
                                            }
                                        }
                                        return undefined
                                    },
                                    _fnCheckInput:
                                    function (e) {
                                        var t = sap.ui.getCore();
                                        var i = this._fnValidateKey(e, t);
                                        var a = this._fnValidateQualifier(e, t);
                                        return i || a
                                    },
                                    _fnValidateKey:
                                    function (e, t) {
                                        var i = false;
                                        this._aGroupKey.forEach(function (t) {
                                            var a = e[t.GroupKeyField].trim();
                                            if (a === "") {
                                                i = true;
                                                this._fnReportMandatoryError(t.GroupKeyField)
                                            }
                                        }.bind(this));
                                        return i
                                    },
                                    _fnValidateQualifier:
                                    function (e, t) {
                                        var i = false;
                                        this._aGroupQualifierList.forEach(function (a) {
                                            var s = this._fnGetQualInputID(a.QualifierID);
                                            var r = t.byId(s);
                                            var o = e[a.QualifierID].trim();
                                            if (o === "") {
                                                if (a.Mandatory) {
                                                    i = true;
                                                    if (a.QualDataType !== "B") {
                                                        this._fnReportMandatoryError(a.QualifierID)
                                                    }
                                                }
                                            } else {
                                                switch (a.QualDataType) {
                                                    case "D":
                                                        if (r) {
                                                            if (! r.isValidValue()) {
                                                                i = true;
                                                                this._fnReportInvalidError(a.QualifierID)
                                                            }
                                                        }
                                                        break
                                                }
                                            }
                                        }.bind(this));
                                        return i
                                    },
                                    _fnReportMessage:
                                    function (e, t, i) {
                                        var a = this.fnGetFieldLabel(e);
                                        var s = "/" + e;
                                        this._oMessageManager.addMessages(new g({
                                            message: t,
                                            type: i,
                                            additionalText: a,
                                            target: s,
                                            processor: this._oModelFormData
                                        }))
                                    },
                                    _fnReportMandatoryError:
                                    function (e) {
                                        this._fnReportMessage(e, this._oI18n.getText("msgMandatory"), T.Error)
                                    },
                                    _fnReportInvalidError:
                                    function (e) {
                                        this._fnReportMessage(e, this._oI18n.getText("msgInvalid"), T.Error)
                                    },
                                    fnGetFieldLabel:
                                    function (e) {
                                        var t = "";
                                        switch (e) {
                                            case "CUSTSHIPPINGPROFILE": t = this._oI18n.getText("labelCustShippingProfile");
                                                break;
                                            case "SHIPPINGPOINT": t = this._oI18n.getText("labelShippingPoint");
                                                break;
                                            case "SHIPTOPARTY": t = this._oI18n.getText("labelShipToParty");
                                                break;
                                            default:
                                                var i = this.fnGetQualifierMetadata(e);
                                                if (i.QualifierID) {
                                                    t = i.QualifierText
                                                }
                                        }
                                        return t
                                    },
                                    fnGetQualifierMetadata:
                                    function (e) {
                                        for (var t = 0; this._aGroupQualifierList.length > t; t++) {
                                            if (this._aGroupQualifierList[t].QualifierID === e) {
                                                return this._aGroupQualifierList[t]
                                            }
                                        }
                                        return {}
                                    },
                                    onValueHelp:
                                    function (e) {
                                        var t,
                                            i,
                                            a,
                                            o;
                                        this._oSourceFieldIDF4 = e.getSource();
                                        var n = this._oSourceFieldIDF4.getId();
                                        switch (n) {
                                            case "CUSTSHIPPINGPROFILE": t = this._oComponent.getModel("");
                                                i = "/xRB4RxSD_I_CSP";
                                                a = "CustomerShippingProfile";
                                                o = "CspDescription";
                                                var l = {
                                                    cols: [
                                                        {
                                                            label: this._oI18n.getText("labelCustShippingProfile"),
                                                            template: "CustomerShippingProfile"
                                                        }, {
                                                            label: this._oI18n.getText("labelDescription"),
                                                            template: "CspDescription"
                                                        }
                                                    ]
                                                };
                                                break;
                                            case "SHIPPINGPOINT": t = this._oComponent.getModel("");
                                                i = "/I_ShippingPointVH";
                                                a = "ShippingPoint";
                                                o = "ShippingPoint_Text";
                                                var l = {
                                                    cols: [
                                                        {
                                                            label: this._oI18n.getText("labelShippingPoint"),
                                                            template: "ShippingPoint"
                                                        }, {
                                                            label: this._oI18n.getText("labelDescription"),
                                                            template: "ShippingPoint_Text"
                                                        }
                                                    ]
                                                };
                                                break;
                                            case "SHIPTOPARTY": t = this._oComponent.getModel("");
                                                i = "/I_Customer_VH";
                                                a = "Customer";
                                                o = "CustomerName";
                                                l = {
                                                    cols: [
                                                        {
                                                            label: this._oI18n.getText("labelCustomer"),
                                                            template: "Customer"
                                                        }, {
                                                            label: this._oI18n.getText("labelName"),
                                                            template: "CustomerName"
                                                        }
                                                    ]
                                                };
                                                break;
                                            default:
                                                if (n.startsWith("Q_")) {
                                                    t = this._oModelMetadata;
                                                    i = "/QualifierValue";
                                                    a = "QualValue";
                                                    o = "QualValueText";
                                                    var u = new s({path: "QualifierID", operator: r.EQ, value1: n.slice(2)});
                                                    l = {
                                                        cols: [
                                                            {
                                                                label: this._oI18n.getText("labelValue"),
                                                                template: "QualValue"
                                                            }, {
                                                                label: this._oI18n.getText("labelDescription"),
                                                                template: "QualValueText"
                                                            }
                                                        ]
                                                    }
                                                }
                                        }
                                        this._currentF4Metadata = {
                                            aFixedFilter: u,
                                            aColumns: l
                                        };
                                        this._fnBuildF4Help(l, t, i, a, o, u)
                                    },
                                    _fnBuildF4Help:
                                    function (e, i, s, r, o, n) {
                                        var l = new t(e);
                                        this._oValueHelpDialog = sap.ui.xmlfragment("com.bosch.rb1m.le.cparam.view.fragments.ValueHelp", this);
                                        this.getView().addDependent(this._oValueHelpDialog);
                                        this._oBasicSearchField = new a({
                                            showSearchButton: true,
                                            search: function (e) {
                                                this._oValueHelpDialog.getFilterBar().fireSearch()
                                            }.bind(this)
                                        });
                                        var u = this._oValueHelpDialog.getFilterBar();
                                        u.setFilterBarExpanded(false);
                                        u.setBasicSearch(this._oBasicSearchField);
                                        u.destroyFilterGroupItems();
                                        for (var h = 0; h < e.cols.length; h++) {
                                            u.addFilterGroupItem(new sap.ui.comp.filterbar.FilterGroupItem({
                                                groupName: "__$INTERNAL$",
                                                name: e.cols[h].template,
                                                label: e.cols[h].label,
                                                control: new _(
                                                    {name: e.cols[h].template}
                                                )
                                            }))
                                        }
                                        this._oValueHelpDialog.getTableAsync().then(function (t) {
                                            t.setModel(i);
                                            t.setModel(l, "columns");
                                            var a = new sap.ui.model.Sorter({path: r, descending: false});
                                            if (t.bindRows) {
                                                t.bindAggregation("rows", {
                                                    path: s,
                                                    sorter: a
                                                })
                                            }
                                            if (t.bindItems) {
                                                t.bindAggregation("items", s, function () {
                                                    return new sap.m.ColumnListItem.ColumnListItem({
                                                        cells: e.map(function (e) {
                                                            return new sap.m.Label({
                                                                text: "{" + e.template + "}"
                                                            })
                                                        })
                                                    })
                                                })
                                            }
                                            this._fnFilterVHTable(this._fnBuildVHFilter(n), this._oValueHelpDialog)
                                        }.bind(this));
                                        if (this._oValueHelpDialog) {
                                            this._oValueHelpDialog.setDescriptionKey(o);
                                            this._oValueHelpDialog.setKey(r);
                                            var f = this._oSourceFieldIDF4.getLabels();
                                            if (f.length > 0) {
                                                this._oValueHelpDialog.setTitle(f[0].getText())
                                            }
                                            this._oValueHelpDialog.open()
                                        }
                                    },
                                    onValueHelpOkPress:
                                    function (e) {
                                        var t = e.getParameter("tokens");
                                        t.forEach(function (e) {
                                            var t = e.getKey();
                                            var i = e.getText();
                                            this._oSourceFieldIDF4.setValue(t);
                                            if (t === i) {
                                                i = ""
                                            }
                                            this._oSourceFieldIDF4.setDescription(i)
                                        }.bind(this));
                                        this._oValueHelpDialog.close()
                                    },
                                    onValueHelpCancelPress:
                                    function () {
                                        this._oValueHelpDialog.close()
                                    },
                                    onValueHelpAfterClose:
                                    function () {
                                        this._oValueHelpDialog.destroy()
                                    },
                                    _fnBuildVHFilter:
                                    function (e, t, i) {
                                        var a = [];
                                        if (i) {
                                            a = i.reduce(function (e, t) {
                                                if (t.getValue()) {
                                                    e.push(new s({path: t.getName(), operator: r.Contains, value1: t.getValue()}))
                                                }
                                                return e
                                            }, [])
                                        }
                                        if (e) {
                                            a.push(e)
                                        }
                                        if (t) {
                                            a.push(new s({
                                                filters: this._currentF4Metadata.aColumns.cols.reduce(function (e, i) {
                                                    e.push(new s({path: i.template, operator: r.Contains, value1: t}));
                                                    return e
                                                }, []),
                                                and: false
                                            }))
                                        }
                                        var o = new s({filters: a, and: true});
                                        return o
                                    },
                                    onFilterBarSearchQual:
                                    function (e) {
                                        var t = this._oBasicSearchField.getValue(),
                                            i = e.getParameter("selectionSet");
                                        var a = this._fnBuildVHFilter(this._currentF4Metadata.aFixedFilter, t, i);
                                        this._fnFilterVHTable(a, this._oValueHelpDialog)
                                    },
                                    _fnFilterVHTable:
                                    function (e, t) {
                                        t.getTableAsync().then(function (i) {
                                            if (i.bindRows) {
                                                i.getBinding("rows").filter(e)
                                            }
                                            if (i.bindItems) {
                                                i.getBinding("items").filter(e)
                                            }
                                            t.update()
                                        })
                                    },
                                    _fnBack:
                                    function () {
                                        this._fnCleanUp();
                                        var e = n.getInstance();
                                        var t = e.getPreviousHash();
                                        if (t !== undefined) {
                                            window.history.go(-1)
                                        } else {
                                            this._oRouter.navTo("Search", true)
                                        }
                                    },
                                    onAfterRendering:
                                    function () {
                                        document.title = this._oI18n.getText("title")
                                    }
                            }
                        )
                    }
                );
