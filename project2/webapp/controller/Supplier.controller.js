sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast",
    "sap/m/MessageBox"
], function (Controller, MessageToast, MessageBox) {
    "use strict";

    // ── OTP stored in memory (never expose in production) ──
    var _generatedOtp = null;
    var _otpTimer     = null;
    var _otpExpiry    = 120; // seconds

    return Controller.extend("com.sapui5.project2.controller.Supplier", {

        /* ─────────────── INIT ─────────────── */

        onInit: function () {
            var oModel = this.getOwnerComponent().getModel();

            if (!oModel.getProperty("/suppliers")) {
                oModel.setProperty("/suppliers", []);
            }

            oModel.setProperty("/newSupplier", {
                supplierId:   "",
                supplierName: "",
                contactName:  "",
                city:         "",
                country:      "",
                phone:        ""
            });

            // OTP state flags
            oModel.setProperty("/otpSendEnabled",    false);
            oModel.setProperty("/otpSectionVisible", false);
            oModel.setProperty("/phoneVerified",     false);
            oModel.setProperty("/resendVisible",     false);
            oModel.setProperty("/enteredOtp",        "");
            oModel.setProperty("/otpTimerText",      "");

            this.getView().setModel(oModel);
        },

        /* ─────────────── VALIDATIONS ─────────────── */

        onValidateSupplierId: function (oEvent) {
            var value = oEvent.getParameter("value");
            var input = oEvent.getSource();
            if (!/^[0-9]+$/.test(value)) {
                input.setValueState("Error");
                input.setValueStateText("Supplier ID must be numeric");
            } else {
                input.setValueState("None");
            }
        },

        onValidateSupplierName: function (oEvent) {
            var value = oEvent.getParameter("value");
            var input = oEvent.getSource();
            if (!/^[a-zA-Z ]+$/.test(value)) {
                input.setValueState("Error");
                input.setValueStateText("Only letters allowed");
            } else {
                input.setValueState("None");
            }
        },

        onValidateContactName: function (oEvent) {
            var value = oEvent.getParameter("value");
            var input = oEvent.getSource();
            if (!/^[a-zA-Z ]+$/.test(value)) {
                input.setValueState("Error");
                input.setValueStateText("Only letters allowed");
            } else {
                input.setValueState("None");
            }
        },

        onValidateCity: function (oEvent) {
            var value = oEvent.getParameter("value");
            var input = oEvent.getSource();
            if (!/^[a-zA-Z ]+$/.test(value)) {
                input.setValueState("Error");
                input.setValueStateText("Only letters allowed");
            } else {
                input.setValueState("None");
            }
        },

        onValidateCountry: function (oEvent) {
            var value = oEvent.getParameter("value");
            var input = oEvent.getSource();
            if (!/^[a-zA-Z ]+$/.test(value)) {
                input.setValueState("Error");
                input.setValueStateText("Only letters allowed");
            } else {
                input.setValueState("None");
            }
        },

        // Phone validation — enables Send OTP button when valid
        onValidatePhone: function (oEvent) {
            var value = oEvent.getParameter("value");
            var input = oEvent.getSource();
            var oModel = this.getView().getModel();

            // Reset verified state when phone changes
            oModel.setProperty("/phoneVerified",     false);
            oModel.setProperty("/otpSectionVisible", false);
            oModel.setProperty("/otpSendEnabled",    false);

            if (!/^\+?[0-9]{10,13}$/.test(value)) {
                input.setValueState("Error");
                input.setValueStateText("Enter a valid phone number (10–13 digits)");
            } else {
                input.setValueState("Success");
                oModel.setProperty("/otpSendEnabled", true);
            }
        },

        /* ─────────────── OTP LOGIC ─────────────── */

        // Generate a 6-digit OTP
        _generateOtp: function () {
            return String(Math.floor(100000 + Math.random() * 900000));
        },

        // Start 120-second countdown timer
        _startTimer: function () {
            var oModel  = this.getView().getModel();
            var seconds = _otpExpiry;

            // Clear any existing timer
            if (_otpTimer) { clearInterval(_otpTimer); }

            oModel.setProperty("/resendVisible", false);

            _otpTimer = setInterval(function () {
                seconds--;
                oModel.setProperty("/otpTimerText", "OTP expires in " + seconds + "s");

                if (seconds <= 0) {
                    clearInterval(_otpTimer);
                    _generatedOtp = null;
                    oModel.setProperty("/otpTimerText",  "OTP expired. Please resend.");
                    oModel.setProperty("/resendVisible", true);
                }
            }.bind(this), 1000);
        },

        // Send OTP — simulated (replace with real SMS API call for production)
        onSendOtp: function () {
            var oModel = this.getView().getModel();
            var phone  = oModel.getProperty("/newSupplier/phone");

            if (!phone) {
                MessageBox.error("Please enter a phone number first.");
                return;
            }

            // Generate and "send" OTP
            _generatedOtp = this._generateOtp();

            // ── SIMULATION: show OTP in console + MessageToast ──
            // In production: call your SMS gateway API here instead
            console.log("OTP for " + phone + " : " + _generatedOtp);
            MessageToast.show(
                "OTP sent to " + phone + "  (Demo OTP: " + _generatedOtp + ")",
                { duration: 6000 }
            );

            // Show OTP input section and start timer
            oModel.setProperty("/otpSectionVisible", true);
            oModel.setProperty("/enteredOtp",        "");
            oModel.setProperty("/phoneVerified",     false);

            this._startTimer();
        },

        // Resend OTP
        onResendOtp: function () {
            this.onSendOtp();
        },

        // Verify OTP entered by user
        onVerifyOtp: function () {
            var oModel      = this.getView().getModel();
            var enteredOtp  = oModel.getProperty("/enteredOtp");

            if (!_generatedOtp) {
                MessageBox.error("OTP has expired. Please request a new one.");
                return;
            }

            if (enteredOtp === _generatedOtp) {
                // ✅ OTP correct
                clearInterval(_otpTimer);
                _generatedOtp = null;

                oModel.setProperty("/phoneVerified",     true);
                oModel.setProperty("/otpSectionVisible", false);
                oModel.setProperty("/otpTimerText",      "");
                oModel.setProperty("/resendVisible",     false);

                MessageToast.show("✅ Phone number verified successfully!");
            } else {
                // ❌ Wrong OTP
                MessageBox.error("Incorrect OTP. Please try again.");
            }
        },

        /* ─────────────── ADD SUPPLIER ─────────────── */

        onAddSupplier: function () {
            var oModel       = this.getView().getModel();
            var oNewSupplier = oModel.getProperty("/newSupplier");
            var aSuppliers   = oModel.getProperty("/suppliers");

            // Required field check
            if (!oNewSupplier.supplierId   ||
                !oNewSupplier.supplierName ||
                !oNewSupplier.contactName  ||
                !oNewSupplier.city         ||
                !oNewSupplier.country      ||
                !oNewSupplier.phone) {
                MessageBox.error("All required fields must be filled.");
                return;
            }

            // Phone must be verified
            if (!oModel.getProperty("/phoneVerified")) {
                MessageBox.error("Please verify the phone number via OTP before adding the supplier.");
                return;
            }

            // Duplicate Supplier ID check
            var existing = aSuppliers.find(function (s) {
                return s.supplierId === oNewSupplier.supplierId;
            });

            if (existing) {
                MessageBox.error("Supplier ID already exists. Use a different ID.");
                return;
            }

            // Add new supplier
            aSuppliers.push({
                supplierId:   oNewSupplier.supplierId,
                supplierName: oNewSupplier.supplierName,
                contactName:  oNewSupplier.contactName,
                city:         oNewSupplier.city,
                country:      oNewSupplier.country,
                phone:        oNewSupplier.phone
            });

            oModel.setProperty("/suppliers", aSuppliers);
            oModel.refresh(true);

            MessageToast.show("Supplier Added Successfully!");

            // Reset form and OTP state
            oModel.setProperty("/newSupplier", {
                supplierId:   "",
                supplierName: "",
                contactName:  "",
                city:         "",
                country:      "",
                phone:        ""
            });

            oModel.setProperty("/phoneVerified",     false);
            oModel.setProperty("/otpSectionVisible", false);
            oModel.setProperty("/otpSendEnabled",    false);
            oModel.setProperty("/enteredOtp",        "");
            oModel.setProperty("/otpTimerText",      "");
            oModel.setProperty("/resendVisible",     false);

            _generatedOtp = null;
            if (_otpTimer) { clearInterval(_otpTimer); }
        },

        /* ─────────────── NAVIGATION ─────────────── */

        onNavInventory: function () {
            this.getOwnerComponent().getRouter().navTo("Inventory");
        }

    });
});