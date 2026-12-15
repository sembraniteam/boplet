const first=['Alex','Avery','Charlie','Elliot','Finley','Harper','Jamie','Jordan','Morgan','Reese','Riley','Robin','Rowan','Sage','Taylor','Quinn','Cameron','Jesse','Blair','Drew'] as const;
const last=['Adams','Avery','Baker','Bennett','Brooks','Brown','Carter','Clarke','Collins','Davies','Ellis','Evans','Foster','Fox','Gray','Green','Hall','Harris','Hayes','Hill','Hughes','Jones','Lane','Miller','Moore','Parker','Reed','Roberts','Scott','Shaw','Smith','Taylor','Turner','Walker','Ward','Watson','White','Wood','Wright'] as const;
export function randomEnglishName(current=''){
 const values=new Uint32Array(2);
 let result;
 do{
  crypto.getRandomValues(values);
  const [given=0,surname=0]=values;
  result=(first[given%first.length]??first[0])+' '+(last[surname%last.length]??last[0]);
 }while(result===current);
 return result;
}
