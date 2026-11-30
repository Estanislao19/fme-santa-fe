import {test} from "node:test";
import assert from "node:assert/strict";
import {normalizeInstagram} from "../lib/instagram";
import {supporterPhoto} from "../lib/supporters";
import {validateRecord} from "../lib/admin/validation";

test("Colaboradores: retratos legados, fotografías y logos sin alterar archivos ni encuadres",()=>{
  const record={kind:"Diputado Nacional",logo:"https://example.com/portrait.webp",image:"",imageFrames:{"https://example.com/portrait.webp":{fit:"contain",x:50,y:50,zoom:1}}};
  const before=JSON.stringify(record);
  assert.equal(supporterPhoto(record),record.logo);
  assert.equal(supporterPhoto({...record,kind:"Empresa"}),undefined);
  assert.equal(supporterPhoto({...record,mediaPresentation:"Logo"}),undefined);
  assert.equal(supporterPhoto({...record,kind:"Otro",mediaPresentation:"Retrato"}),record.logo);
  assert.equal(supporterPhoto({...record,image:"https://example.com/photo.webp"}),"https://example.com/photo.webp");
  assert.equal(JSON.stringify(record),before);
});

test("Instagram de colaboradores: opcional, normalizado, sin dominios ajenos ni enlaces ejecutables",()=>{
  assert.equal(normalizeInstagram(""),"");
  assert.equal(normalizeInstagram("  https://instagram.com/cuenta_demo/?utm_source=test#bio "),"https://www.instagram.com/cuenta_demo/");
  for(const value of ["javascript:alert(1)","http://instagram.com/test","https://instagram.com.evil.test/test","https://evil.test/test","https://user:pass@instagram.com/test","https://instagram.com:444/test","https://instagram.com/p/abc/","https://instagram.com/accounts/","@usuario"])
    assert.equal(normalizeInstagram(value),null,value);
  const envelope={kind:"collaborators",slug:"prueba",active:true,featured:false,sort_order:1,state:"draft",revision:1,data:{name:"Prueba",kind:"Persona"}};
  assert.equal(validateRecord(envelope).data.instagram,"");
  assert.equal(validateRecord(envelope).data.mediaPresentation,"Automática");
  assert.equal(validateRecord({...envelope,data:{...envelope.data,instagram:"https://instagram.com/cuenta_demo/?ref=prueba"}}).data.instagram,"https://www.instagram.com/cuenta_demo/");
  assert.throws(()=>validateRecord({...envelope,data:{...envelope.data,instagram:"https://other.test/test"}}));
  assert.equal(validateRecord({...envelope,data:{...envelope.data,instagram:""}}).data.instagram,"");
});
