'use strict';

const real = (lines = []) => ({ lines, approximate: false });
const approximate = (lines) => ({ lines, approximate: true });
const notSimulated = () => approximate(['(output not simulated)']);

const isAddress = (text) => /^(\d{1,3}\.){3}\d{1,3}$/.test(text || '') && text.split('.').every((n) => Number(n) <= 255);

const maskOf = (bits) => {
  const value = bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0;
  return [24, 16, 8, 0].map((s) => (value >>> s) & 255).join('.');
};

module.exports = { real, approximate, notSimulated, isAddress, maskOf };
