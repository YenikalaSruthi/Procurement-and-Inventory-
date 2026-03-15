sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast"
], function (Controller, MessageToast) {
    "use strict";

    return Controller.extend("com.sapui5.project2.controller.Inventory", {

        onInit: function () {

            // Use global shared model
            var oModel = this.getOwnerComponent().getModel();
            this.getView().setModel(oModel);

        },

        onUpdateStock: function (oEvent) {

            // Get model
            var oModel = this.getView().getModel();

            // Get row context
            var oContext = oEvent.getSource().getBindingContext();
            var sPath = oContext.getPath();

            // Get updated data
            var oData = oModel.getProperty(sPath);

            // Refresh model so charts update
            oModel.refresh(true);

            MessageToast.show("Stock updated for " + oData.productName);

        }

    });
});