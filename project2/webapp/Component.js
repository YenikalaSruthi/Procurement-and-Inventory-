sap.ui.define([
    "sap/ui/core/UIComponent",
    "com/sapui5/project2/model/models"
], (UIComponent, models) => {
    "use strict";

    return UIComponent.extend("com.sapui5.project2.Component", {

        metadata: {
            manifest: "json",
            interfaces: [
                "sap.ui.core.IAsyncContentCreation"
            ]
        },

       init: function () {

    UIComponent.prototype.init.apply(this, arguments);

    // Device model
    this.setModel(models.createDeviceModel(), "device");

    // GLOBAL DATA MODEL
    var oData = {
        products: [],
        suppliers: [],
        newProduct: {
            productId: "",
            productName: "",
            supplierId: "",
            unitPrice: "",
            unitsInStock: "",
            unitsOnOrder: ""
        },
        newSupplier: {
            supplierId: "",
            companyName: "",
            address: "",
            phone: "",
            location: "",
            contact: ""
        }
    };

    var oModel = new sap.ui.model.json.JSONModel(oData);
    this.setModel(oModel);

    // Start router
    this.getRouter().initialize();
}
    });
});