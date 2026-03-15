sap.ui.define([
"sap/ui/core/mvc/Controller",
"sap/m/MessageToast",
"sap/m/MessageBox"
], function (Controller, MessageToast, MessageBox) {
"use strict";

return Controller.extend("com.sapui5.project2.controller.Product", {

onInit:function(){

var oModel=this.getOwnerComponent().getModel();

if(!oModel.getProperty("/products")){
oModel.setProperty("/products",[]);
}

if(!oModel.getProperty("/newProduct")){
oModel.setProperty("/newProduct",{
productId:"",
productName:"",
supplierId:"",
unitPrice:"",
unitsInStock:"",
unitsOnOrder:""
});
}

this.getView().setModel(oModel);

},

/* ------------ VALIDATIONS ------------ */

// Product ID
onValidateProductId:function(oEvent){

var value=oEvent.getParameter("value");
var input=oEvent.getSource();

if(!/^[0-9]+$/.test(value)){
input.setValueState("Error");
input.setValueStateText("Product ID must be numeric");
}else{
input.setValueState("None");
}

},

// Product Name
onValidateProductName:function(oEvent){

var value=oEvent.getParameter("value");
var input=oEvent.getSource();

if(!/^[a-zA-Z ]+$/.test(value)){
input.setValueState("Error");
input.setValueStateText("Only letters allowed");
}else{
input.setValueState("None");
}

},

// Supplier ID
onValidateSupplierId:function(oEvent){

var value=oEvent.getParameter("value");
var input=oEvent.getSource();

if(!/^[0-9]+$/.test(value)){
input.setValueState("Error");
input.setValueStateText("Supplier ID must be numeric");
}else{
input.setValueState("None");
}

},

// Price
onValidatePrice:function(oEvent){

var value=oEvent.getParameter("value");
var input=oEvent.getSource();

if(value<=0){
input.setValueState("Error");
input.setValueStateText("Price must be greater than 0");
}else{
input.setValueState("None");
}

},

// Stock
onValidateStock:function(oEvent){

var value=oEvent.getParameter("value");
var input=oEvent.getSource();

if(value<0){
input.setValueState("Error");
input.setValueStateText("Stock cannot be negative");
}else{
input.setValueState("None");
}

},

// Units On Order
onValidateOrder:function(oEvent){

var value=oEvent.getParameter("value");
var input=oEvent.getSource();

if(value<0){
input.setValueState("Error");
input.setValueStateText("Order value cannot be negative");
}else{
input.setValueState("None");
}

},

/* ------------ ADD PRODUCT ------------ */

onAddProduct:function(){

var oModel=this.getView().getModel();
var oNewProduct=oModel.getProperty("/newProduct");
var aProducts=oModel.getProperty("/products");

if(!oNewProduct.productId||
!oNewProduct.productName||
!oNewProduct.supplierId||
!oNewProduct.unitPrice||
!oNewProduct.unitsInStock){

MessageBox.error("All required fields must be filled");
return;

}

var stock=Number(oNewProduct.unitsInStock);
var order=Number(oNewProduct.unitsOnOrder||0);

// check existing product

var existing=aProducts.find(function(p){
return p.productId===oNewProduct.productId;
});

if(existing){

existing.unitsInStock=Number(existing.unitsInStock)+stock;
existing.unitsOnOrder=Number(existing.unitsOnOrder)+order;
existing.unitPrice=oNewProduct.unitPrice;

MessageToast.show("Product Updated");

}else{

if(stock<=0){
MessageBox.error("Stock must be greater than zero");
return;
}

aProducts.push({
productId:oNewProduct.productId,
productName:oNewProduct.productName,
supplierId:oNewProduct.supplierId,
unitPrice:oNewProduct.unitPrice,
unitsInStock:stock,
unitsOnOrder:order
});

MessageToast.show("Product Added");

}

oModel.setProperty("/products",aProducts);
oModel.refresh(true);

// reset form

oModel.setProperty("/newProduct",{
productId:"",
productName:"",
supplierId:"",
unitPrice:"",
unitsInStock:"",
unitsOnOrder:""
});

},

/* ------------ NAVIGATION ------------ */

onNavSupplier:function(){

this.getOwnerComponent().getRouter().navTo("Supplier");

}

});
});