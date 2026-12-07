const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const vm = require('node:vm');
const babel = require('@babel/core');

const source = fs.readFileSync(require.resolve('../locationSearch.js'), 'utf8');
const code = babel.transformSync(source, {
  configFile: false,
  babelrc: false,
  plugins: ['@babel/plugin-transform-modules-commonjs']
}).code;
const moduleBox = {exports: {}};
vm.runInNewContext(code, {
  module: moduleBox,
  exports: moduleBox.exports,
  require,
  globalThis,
  URL,
  AbortController
});
const {normalizeLocationSearchResults, searchTerritory, locationZoom} = moduleBox.exports;

test('normaliza resultados territoriais com província e zoom', () => {
  const rows = normalizeLocationSearchResults({results: [{
    id: '1',
    label: 'Benguela, Angola',
    context: 'Benguela · Angola',
    latitude: -12.5797,
    longitude: 13.4072,
    kind: 'state',
    province: 'Benguela'
  }]});
  assert.equal(rows.length, 1);
  assert.equal(rows[0].province, 'Benguela');
  assert.equal(rows[0].zoom, 8);
  assert.match(rows[0].mapsUrl, /-12\.5797,13\.4072/);
  assert.equal(locationZoom('municipality'), 11);
});

test('pesquisa usa o servidor e mantém a descrição geográfica', async () => {
  let requested = '';
  const rows = await searchTerritory({
    api: 'https://example.test/',
    token: 'token',
    query: 'Huambo',
    fetchImpl: async (url, options) => {
      requested = url;
      assert.equal(options.headers.Authorization, 'Bearer token');
      return {
        ok: true,
        json: async () => ({results: [{
          id: 'h',
          label: 'Huambo · Angola',
          context: 'Huambo · Angola',
          latitude: -12.7761,
          longitude: 15.7392,
          kind: 'city'
        }]})
      };
    }
  });
  assert.match(requested, /api\/location\/search/);
  assert.match(requested, /Huambo/);
  assert.equal(rows[0].zoom, 13);
});

