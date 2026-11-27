import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import sharp from "sharp";
import { optimizeImage } from "../lib/admin/images";
import {NextRequest} from "next/server";
import {sameUploadOrigin} from "../lib/admin/request-origin";
test("Upload: conserva CSRF en producción y acepta el Host loopback normalizado por NextURL",()=>{
  const request=new NextRequest("http://127.0.0.1:3004/api/admin/media/",{headers:{origin:"http://127.0.0.1:3004",host:"127.0.0.1:3004"}});
  assert.equal(request.nextUrl.origin,"http://localhost:3004");
  assert.equal(sameUploadOrigin(request.headers.get("origin"),request.nextUrl.origin,request.headers.get("host")),true);
  assert.equal(sameUploadOrigin("https://fme-santa-fe.netlify.app","https://fme-santa-fe.netlify.app","fme-santa-fe.netlify.app"),true);
  for(const origin of [null,"null","https://evil.invalid","https://fme-santa-fe.netlify.app.evil.invalid","https://fme-santa-fe.netlify.app/path"])
    assert.equal(sameUploadOrigin(origin,"https://fme-santa-fe.netlify.app","fme-santa-fe.netlify.app"),false);
  for(const [origin,host] of [["http://127.0.0.1:3005","127.0.0.1:3005"],["https://127.0.0.1:3004","127.0.0.1:3004"],["http://127.0.0.1:3004","evil.invalid"],["http://127.0.0.1:3004",null]])
    assert.equal(sameUploadOrigin(origin,"http://localhost:3004",host),false);
});
test("optimiza imágenes reales y rechaza SVG disfrazado o archivos inválidos",async()=>{
  const output=await optimizeImage(readFileSync("public/media/demo/socias/foto-demo-01.webp"));
  const metadata=await sharp(output).metadata();
  assert.equal(metadata.format,"webp");assert.ok(metadata.width!<=1600&&metadata.height!<=1600);assert.equal(metadata.exif,undefined);
  await assert.rejects(optimizeImage(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100"/></svg>')),/no permitido/);
  await assert.rejects(optimizeImage(Buffer.from("no es una imagen")));
});
