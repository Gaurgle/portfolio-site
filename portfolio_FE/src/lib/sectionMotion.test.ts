import { test } from "node:test";
import assert from "node:assert/strict";
import { headingArrived, shouldSnap } from "./sectionMotion.ts";

test("scrolling towards a nearby section settles it in either direction", () => {
    assert.ok(shouldSnap(40,120,900));
    assert.ok(shouldSnap(-40,-120,900));
    assert.ok(shouldSnap(-12,140,900));
    assert.ok(!shouldSnap(100,300,900));
    assert.ok(!shouldSnap(100,300,1600));
});

test("small steps away from a section and deliberate overshoots stay free", () => {
    assert.ok(!shouldSnap(-10,0,900));
    assert.ok(!shouldSnap(30,12,900));
    assert.ok(!shouldSnap(-50,160,900));
    assert.ok(!shouldSnap(0,200,900));
});

test("Index catches a wider approach and a small overshoot but lets the reader leave", () => {
    assert.ok(shouldSnap(110,220,900,true));
    assert.ok(shouldSnap(-60,210,900,true));
    assert.ok(!shouldSnap(-95,210,900,true));
    assert.ok(!shouldSnap(-20,0,900,true));
    assert.ok(!shouldSnap(-37,-10,900,true));
});

test("headings start lifting at arrival and stay lifted through small adjustments", () => {
    for (const distance of [210,55,5,-5]) {
        assert.ok(!headingArrived(distance,900,false));
    }
    assert.ok(headingArrived(.25,900,false));
    assert.ok(headingArrived(0,900,false));
    assert.ok(headingArrived(-40,900,true));
    assert.ok(!headingArrived(-260,900,true));
    assert.ok(headingArrived(45,844,false,true));
    assert.ok(!headingArrived(190,844,false,true));
});

test("free sections lift after a near landing without lifting early or snapping back", () => {
    for (const distance of [-58,90,138]) {
        assert.ok(!headingArrived(distance,900,false));
        assert.ok(headingArrived(distance,900,false,true));
        assert.ok(headingArrived(distance+4,900,true));
    }
    assert.ok(!headingArrived(-140,900,false,true));
});
