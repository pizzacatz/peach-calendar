// Run event discovery from the command line: node discover.js
const { loadEnv } = require('./lib/store');
const { runDiscovery } = require('./lib/pipeline');

loadEnv();
runDiscovery({ onProgress: (p) => console.log(p) })
  .then((r) => {
    console.log(`Done. ${r.searched} searches, ${r.crawled} civic sites crawled, ${r.agendas} agendas read, ${r.pages} pages, ${r.extracted} valid events, ${r.rejected} rejected, ${r.total} on the calendar.`);
    for (const e of r.errors) console.log(`Error: ${e}`);
  })
  .catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
