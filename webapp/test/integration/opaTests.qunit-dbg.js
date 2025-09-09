/* global QUnit */
QUnit.config.autostart = false;

sap.ui.getCore().attachInit(function () {
	"use strict";

	sap.ui.require([
		"com/bosch/rb1m/le/cparam/test/integration/AllJourneys"
	], function () {
		QUnit.start();
	});
});