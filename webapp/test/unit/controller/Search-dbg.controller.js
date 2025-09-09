/*global QUnit*/

sap.ui.define([
	"com/bosch/rb1m/le/cparam/controller/Search.controller"
], function (Controller) {
	"use strict";

	QUnit.module("Search Controller");

	QUnit.test("I should test the Search controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});