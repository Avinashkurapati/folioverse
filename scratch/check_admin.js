const fs = require('fs');

['client/src/store/portfolioStore.ts', 'client/src/components/dashboard/FolioVerseTopBar.tsx', 'server/src/routes/auth.ts'].forEach(p => {
  if (fs.existsSync(p)) {
    const txt = fs.readFileSync(p, 'utf-8');
    const m = txt.match(/avinash[^\s"']*/gi);
    console.log(p, m ? [...new Set(m)] : 'none');
  }
});
