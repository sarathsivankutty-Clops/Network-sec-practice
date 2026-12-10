'use strict';

const assert = require('assert');
const { test, done } = require('../harness.cjs');
const { loadCatalog } = require('../../core/catalog.js');

const ios = loadCatalog('ios');
const win = loadCatalog('windows');

test('ios: abbreviations resolve', () => {
  assert.strictEqual(ios.resolve('sh ip int br').command, 'show ip interface brief');
  assert.strictEqual(ios.resolve('conf t').command, 'configure terminal');
  assert.strictEqual(ios.resolve('sh int trunk').command, 'show interfaces trunk');
});

test('ios: arguments follow the command', () => {
  assert.deepStrictEqual(ios.resolve('int vl20'), { status: 'known', command: 'interface', args: ['vl20'] });
  assert.deepStrictEqual(ios.resolve('sw trunk allowed vlan 10,20').args, ['10,20']);
  assert.deepStrictEqual(ios.resolve('sh vlan br'), { status: 'known', command: 'show vlan brief', args: [] });
  assert.deepStrictEqual(ios.resolve('ping 10.1.50.10').args, ['10.1.50.10']);
});

test('ios: "no" prefixes any command', () => {
  assert.deepStrictEqual(ios.resolve('no ip helper 10.1.50.10'),
    { status: 'known', command: 'no ip helper-address', args: ['10.1.50.10'] });
});

test('ios: errors report the failing word', () => {
  assert.deepStrictEqual(ios.resolve('show ip foobar'), { status: 'unknown', at: 8 });
  assert.deepStrictEqual(ios.resolve('show foobar'), { status: 'unknown', at: 5 });
  assert.strictEqual(ios.resolve('show ip').status, 'incomplete');
});

test('ios: help and completion', () => {
  assert(ios.help('show ip ?').includes('route'));
  assert(ios.help('show ip ro?').every((w) => w.startsWith('ro')));
  assert.strictEqual(ios.complete('conf'), 'conf');
  assert.strictEqual(ios.complete('show ip interface br'), 'show ip interface brief ');
});

test('windows: whole command word, any case', () => {
  assert.deepStrictEqual(win.resolve('IPCONFIG /all'), { status: 'known', command: 'ipconfig', args: ['/all'] });
  assert.deepStrictEqual(win.resolve('ipconf'), { status: 'unknown', at: 0 });
  assert.strictEqual(win.resolve('get-netipaddress').command, 'Get-NetIPAddress');
  assert.strictEqual(win.complete('Get-NetIPAddr'), 'Get-NetIPAddress ');
});

done();
