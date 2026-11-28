// Teste rápido do parser e da pesquisa (sem rede): npm run test:smoke
import assert from 'node:assert/strict'
import { parseM3U } from '../src/services/m3uParser'
import { searchChannels } from '../src/services/searchService'

const sample = `#EXTM3U
#EXTINF:-1 tvg-id="CNN.us@SD" tvg-logo="https://x.test/cnn.png" group-title="News",CNN (1080p)
https://example.com/cnn.m3u8
#EXTVLCOPT:http-referrer=https://example.com
#EXTINF:-1 tvg-id="ESPN.us" group-title="Sports;Entertainment",ESPN
https://example.com/espn.m3u8
#EXTINF:-1 tvg-id="RTP1.pt" group-title="General",RTP 1
http://example.com/rtp1.m3u8
#EXTINF:-1 group-title="News",Perigoso
javascript:alert(1)
#EXTINF:-1 group-title="XXX",Adulto
https://example.com/x.m3u8
#EXTINF:-1 group-title="Music",Música Ão
https://example.com/musica.m3u8`
const ch = parseM3U(sample)
assert.equal(ch.length, 4, 'ignora URLs inseguras e grupo XXX')
assert.equal(ch[0].country, 'US'); assert.equal(ch[0].logo, 'https://x.test/cnn.png')
assert.deepEqual(ch[1].groups, ['Sports', 'Entertainment'])
assert.equal(searchChannels(ch, { query: 'cnn' })[0].name, 'CNN (1080p)')
assert.equal(searchChannels(ch, { query: 'musica ao' }).length, 1, 'ignora acentos')
assert.equal(searchChannels(ch, { query: 'sport' })[0].name, 'ESPN', 'pesquisa por categoria')
assert.equal(searchChannels(ch, { query: 'portugal' })[0].name, 'RTP 1', 'pesquisa por país')
assert.equal(searchChannels(ch, { query: 'zzz' }).length, 0)

let big = '#EXTM3U\n'
for (let i = 0; i < 20000; i++) big += `#EXTINF:-1 tvg-id="Canal${i}.us" tvg-logo="https://x.test/${i}.png" group-title="${['News', 'Sports', 'Music'][i % 3]}",Canal ${i} Sport\nhttps://example.com/${i}.m3u8\n`
let t = performance.now(); const list = parseM3U(big); const tp = performance.now() - t
t = performance.now(); const r = searchChannels(list, { query: 'canal 19 sport' }); const ts = performance.now() - t
console.log(`OK — parse de ${list.length} canais: ${tp.toFixed(0)} ms; pesquisa (${r.length} resultados): ${ts.toFixed(1)} ms`)
assert.ok(ts < 100)
