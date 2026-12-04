const deliveryHasFee=a=>Number(a?.deliveryFee||0)>0;
function deliveryFinished(a) {
 if(!a)return true;
 if(a.locationClearedAt||a.adminFinalConfirmedAt)return true;
 if(deliveryHasFee(a))return !!a.adminDeliveryPaymentConfirmedAt;
 return !!a.driverConfirmedAt||/^(entregue|conclu)/i.test(String(a.orderStatus||a.status||''));
}
const locationAssignmentActive=a=>!!a&&!a.releasedAt&&!a.archivedAt&&
 !/cancel|recus|arquiv/i.test(String(a.status||''))&&!deliveryFinished(a);
module.exports={deliveryHasFee,deliveryFinished,locationAssignmentActive};
