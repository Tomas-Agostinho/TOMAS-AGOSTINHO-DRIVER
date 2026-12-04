const rowKey=(row,kind='recent')=>String(row?.assignmentId||row?.id||row?.orderId||'')+
 ':'+String(kind==='recycle'?(row?.archivedAt||''):(row?.confirmedAt||row?.createdAt||''));
function visibleRows(rows,hidden=[],kind='recent'){
 const keys=new Set(Array.isArray(hidden)?hidden:[]);
 return (rows||[]).filter(row=>!keys.has(rowKey(row,kind)));
}
function hideRows(previous,rows,kind='recent'){
 return [...new Set([...(Array.isArray(previous)?previous:[]),...(rows||[]).map(row=>rowKey(row,kind))])];
}
module.exports={rowKey,visibleRows,hideRows};
