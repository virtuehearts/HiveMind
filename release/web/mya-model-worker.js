/*
MIT License

Copyright (c) 2024 Xuan Son NGUYEN

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
var yt=Object.defineProperty,bt=Object.defineProperties,vt=Object.getOwnPropertyDescriptors,ae=Object.getOwnPropertySymbols,Ye=Object.prototype.hasOwnProperty,Ve=Object.prototype.propertyIsEnumerable,ye=(t,e)=>(e=Symbol[t])?e:Symbol.for("Symbol."+t),kt=Math.pow,be=(t,e,r)=>e in t?yt(t,e,{enumerable:!0,configurable:!0,writable:!0,value:r}):t[e]=r,A=(t,e)=>{for(var r in e||(e={}))Ye.call(e,r)&&be(t,r,e[r]);if(ae)for(var r of ae(e))Ve.call(e,r)&&be(t,r,e[r]);return t},O=(t,e)=>bt(t,vt(e)),Re=(t,e)=>{var r={};for(var n in t)Ye.call(t,n)&&e.indexOf(n)<0&&(r[n]=t[n]);if(t!=null&&ae)for(var n of ae(t))e.indexOf(n)<0&&Ve.call(t,n)&&(r[n]=t[n]);return r},f=(t,e,r)=>be(t,typeof e!="symbol"?e+"":e,r),d=(t,e,r)=>new Promise((n,s)=>{var a=i=>{try{o(r.next(i))}catch(c){s(c)}},l=i=>{try{o(r.throw(i))}catch(c){s(c)}},o=i=>i.done?n(i.value):Promise.resolve(i.value).then(a,l);o((r=r.apply(t,e)).next())}),J=function(t,e){this[0]=t,this[1]=e},Ne=(t,e,r)=>{var n=(l,o,i,c)=>{try{var u=r[l](o),w=(o=u.value)instanceof J,v=u.done;Promise.resolve(w?o[0]:o).then(p=>w?n(l==="return"?l:"next",o[1]?{done:p.done,value:p.value}:p,i,c):i({value:p,done:v})).catch(p=>n("throw",p,i,c))}catch(p){c(p)}},s=l=>a[l]=o=>new Promise((i,c)=>n(l,o,i,c)),a={};return r=r.apply(t,e),a[ye("asyncIterator")]=()=>a,s("next"),s("throw"),s("return"),a},Ke=(t,e,r)=>(e=t[ye("asyncIterator")])?e.call(t):(t=t[ye("iterator")](),e={},r=(n,s)=>(s=t[n])&&(e[n]=a=>new Promise((l,o,i)=>(a=s.call(t,a),i=a.done,Promise.resolve(a.value).then(c=>l({value:c,done:i}),o)))),r("next"),r("return"),e),Qe={maxFileSize:4*1024*1024*1024-1,shardSize:2*1024*1024*1024},Xe=1179993927,Ze="general.alignment",Mt="split.no",et="split.count",Nt="split.tensors.count",At={0:1,1:1,2:2,3:2,4:4,5:4,6:4,7:1,10:8,11:8,12:8},tt=class extends Error{},St=class{constructor(t){this.bytes=t,f(this,"pos",0),f(this,"view"),this.view=new DataView(t.buffer,t.byteOffset,t.byteLength)}need(t){if(this.pos+t>this.bytes.byteLength)throw new tt}u32(){this.need(4);let t=this.view.getUint32(this.pos,!0);return this.pos+=4,t}u16(){this.need(2);let t=this.view.getUint16(this.pos,!0);return this.pos+=2,t}u64(){this.need(8);let t=Number(this.view.getBigUint64(this.pos,!0));return this.pos+=8,t}skip(t){this.need(t),this.pos+=t}str(){let t=this.u64();this.need(t);let e=new TextDecoder().decode(this.bytes.subarray(this.pos,this.pos+t));return this.pos+=t,e}skipValue(t){if(t===8)this.skip(this.u64());else if(t===9){let e=this.u32(),r=this.u64();if(e===8||e===9)for(let n=0;n<r;n++)this.skipValue(e);else this.skip(r*this.typeSize(e))}else this.skip(this.typeSize(t))}slice(t){return this.bytes.slice(t,this.pos)}typeSize(t){let e=At[t];if(e===void 0)throw new Error(`Unknown GGUF type ${t}`);return e}},Et=t=>{let e=new St(t);if(e.u32()!==Xe)throw new Error("Not a GGUF file");let r=e.u32();if(r<2)throw new Error(`Unsupported GGUF version ${r}`);let n=e.u64(),s=e.u64(),a=[],l=32,o=0,i="",c="";for(let v=0;v<s;v++){let p=e.pos,h=e.str(),m=e.u32();h===Ze&&m===4?l=e.u32():h===et&&m===2?o=e.u16():h==="general.architecture"&&m===8?i=e.str():h==="general.type"&&m===8?c=e.str():e.skipValue(m),a.push({key:h,raw:e.slice(p)})}let u=[];for(let v=0;v<n;v++){let p=e.pos,h=e.str(),m=e.u32();e.skip(m*8+4);let k=e.slice(p);u.push({name:h,raw:k,offset:e.u64()})}let w=Math.ceil(e.pos/l)*l;return{version:r,splitCount:o,arch:i,type:c,kvs:a,tensors:u,alignment:l,dataStart:w}},nt=t=>d(void 0,null,function*(){let e=8388608;for(;;){e=Math.min(e,t.size);let r=new Uint8Array(yield t.slice(0,e).arrayBuffer());try{return Et(r)}catch(n){if(!(n instanceof tt)||e===t.size)throw n;e*=4}}}),Rt=t=>d(void 0,null,function*(){let e=yield nt(t);return{arch:e.arch,type:e.type,splitCount:e.splitCount,tensorNames:e.tensors.map(r=>r.name)}}),xt=class{constructor(){f(this,"parts",[]),f(this,"length",0)}bytes(t){this.parts.push(t),this.length+=t.byteLength}num(t,e,r){let n=new Uint8Array(e);r(new DataView(n.buffer)),this.bytes(n)}u16(t){this.num(t,2,e=>e.setUint16(0,t,!0))}u32(t){this.num(t,4,e=>e.setUint32(0,t,!0))}i32(t){this.num(t,4,e=>e.setInt32(0,t,!0))}u64(t){this.num(t,8,e=>e.setBigUint64(0,BigInt(t),!0))}str(t){let e=new TextEncoder().encode(t);this.u64(e.byteLength),this.bytes(e)}finish(t){let e=Math.ceil(this.length/t)*t,r=new Uint8Array(e),n=0;for(let s of this.parts)r.set(s,n),n+=s.byteLength;return r}},Ct=t=>d(void 0,null,function*(){let{maxFileSize:e,shardSize:r}=Qe;if(t.size<e)return[t];let n=yield nt(t);if(n.splitCount>1)throw new Error("A shard of a split GGUF is bigger than 4GB, please split the model into smaller shards");let{tensors:s,alignment:a,dataStart:l}=n,o=t.size-l,i=[],c=0;s.forEach((p,h)=>{let m=h+1<s.length?s[h+1].offset:o;if(m<p.offset||h===0&&p.offset!==0)throw new Error("GGUF tensors are not stored in order");(i.length===0||m-c>r)&&(i.push([]),c=p.offset),i[i.length-1].push(p)});let u=n.kvs.find(p=>p.key===Ze),w=(t.name||"model").replace(/\.gguf$/i,""),v=p=>String(p).padStart(5,"0");return i.map((p,h)=>{let m=p[0].offset,k=h+1<i.length?i[h+1][0].offset:o,_=h===0?n.kvs.filter(U=>!U.key.startsWith("split.")):u?[u]:[],N=new xt;N.u32(Xe),N.u32(n.version),N.u64(p.length),N.u64(_.length+3);for(let U of _)N.bytes(U.raw);N.str(Mt),N.u32(2),N.u16(h),N.str(et),N.u32(2),N.u16(i.length),N.str(Nt),N.u32(5),N.i32(s.length);for(let U of p)N.bytes(U.raw),N.u64(U.offset-m);let R=N.finish(a),I=t.slice(l+m,l+k);return new File([R,I],`${w}-${v(h+1)}-of-${v(i.length)}.gguf`)})}),rt=1,st={erro_evt:{name:"erro_evt",structName:"glue_msg_error",className:"GlueMsgError",fields:[{type:"str",name:"message",isNullable:!1}]},load_req:{name:"load_req",structName:"glue_msg_load_req",className:"GlueMsgLoadReq",fields:[{type:"arr_str",name:"model_paths",isNullable:!1},{type:"str",name:"mmproj_path",isNullable:!0},{type:"bool",name:"n_ctx_auto",isNullable:!1},{type:"bool",name:"use_mmap",isNullable:!1},{type:"bool",name:"use_mlock",isNullable:!1},{type:"int",name:"n_gpu_layers",isNullable:!1},{type:"bool",name:"token_embd_on_gpu",isNullable:!0},{type:"int",name:"rpc_mem_max",isNullable:!0},{type:"int",name:"n_ctx",isNullable:!1},{type:"int",name:"n_threads",isNullable:!1},{type:"str",name:"model_alias",isNullable:!0},{type:"int",name:"log_level",isNullable:!0},{type:"bool",name:"embeddings",isNullable:!0},{type:"bool",name:"offload_kqv",isNullable:!0},{type:"int",name:"n_batch",isNullable:!0},{type:"int",name:"n_ubatch",isNullable:!0},{type:"int",name:"n_parallel",isNullable:!0},{type:"str",name:"pooling_type",isNullable:!0},{type:"str",name:"rope_scaling_type",isNullable:!0},{type:"float",name:"rope_freq_base",isNullable:!0},{type:"float",name:"rope_freq_scale",isNullable:!0},{type:"float",name:"yarn_ext_factor",isNullable:!0},{type:"float",name:"yarn_attn_factor",isNullable:!0},{type:"float",name:"yarn_beta_fast",isNullable:!0},{type:"float",name:"yarn_beta_slow",isNullable:!0},{type:"int",name:"yarn_orig_ctx",isNullable:!0},{type:"str",name:"cache_type_k",isNullable:!0},{type:"str",name:"cache_type_v",isNullable:!0},{type:"bool",name:"kv_unified",isNullable:!0},{type:"bool",name:"flash_attn",isNullable:!0},{type:"bool",name:"swa_full",isNullable:!0},{type:"int",name:"n_ctx_checkpoints",isNullable:!0},{type:"int",name:"checkpoint_min_step",isNullable:!0},{type:"str",name:"chat_template",isNullable:!0},{type:"bool",name:"jinja",isNullable:!0},{type:"arr_str",name:"default_template_kwargs_keys",isNullable:!0},{type:"arr_str",name:"default_template_kwargs_vals",isNullable:!0},{type:"bool",name:"reasoning",isNullable:!0},{type:"int",name:"image_min_tokens",isNullable:!0},{type:"int",name:"image_max_tokens",isNullable:!0},{type:"bool",name:"warmup",isNullable:!0},{type:"bool",name:"no_kv_offload",isNullable:!0},{type:"bool",name:"mmproj_offload",isNullable:!0},{type:"bool",name:"cont_batching",isNullable:!0},{type:"int",name:"n_keep",isNullable:!0},{type:"bool",name:"ctx_shift",isNullable:!0},{type:"bool",name:"cache_idle_slots",isNullable:!0},{type:"int",name:"n_cache_reuse",isNullable:!0},{type:"arr_str",name:"lora_paths",isNullable:!0},{type:"arr_float",name:"lora_scales",isNullable:!0},{type:"bool",name:"lora_init_without_apply",isNullable:!0},{type:"str",name:"spec_draft_model",isNullable:!0},{type:"int",name:"spec_draft_ngl",isNullable:!0},{type:"int",name:"spec_draft_n_max",isNullable:!0},{type:"int",name:"spec_draft_n_min",isNullable:!0},{type:"float",name:"spec_draft_p_min",isNullable:!0},{type:"int",name:"spec_draft_threads",isNullable:!0},{type:"int",name:"spec_draft_threads_batch",isNullable:!0},{type:"str",name:"spec_type",isNullable:!0},{type:"int",name:"spec_ngram_simple_size_n",isNullable:!0},{type:"int",name:"spec_ngram_simple_size_m",isNullable:!0},{type:"int",name:"spec_ngram_simple_min_hits",isNullable:!0},{type:"int",name:"spec_ngram_mod_n_min",isNullable:!0},{type:"int",name:"spec_ngram_mod_n_max",isNullable:!0},{type:"int",name:"spec_ngram_mod_n_match",isNullable:!0},{type:"arr_str",name:"kv_overrides_keys",isNullable:!0},{type:"arr_str",name:"kv_overrides_vals",isNullable:!0},{type:"int",name:"reasoning_budget_tokens",isNullable:!0},{type:"str",name:"reasoning_budget_message",isNullable:!0},{type:"str",name:"reasoning_format",isNullable:!0},{type:"bool",name:"skip_chat_parsing",isNullable:!0},{type:"bool",name:"prefill_assistant",isNullable:!0}]},load_res:{name:"load_res",structName:"glue_msg_load_res",className:"GlueMsgLoadRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"int",name:"n_rpc_workers",isNullable:!1},{type:"int",name:"n_ctx",isNullable:!1},{type:"int",name:"n_batch",isNullable:!1},{type:"int",name:"n_ubatch",isNullable:!1},{type:"int",name:"n_vocab",isNullable:!1},{type:"int",name:"n_ctx_train",isNullable:!1},{type:"int",name:"n_embd",isNullable:!1},{type:"int",name:"n_layer",isNullable:!1},{type:"arr_str",name:"metadata_key",isNullable:!1},{type:"arr_str",name:"metadata_val",isNullable:!1},{type:"int",name:"token_bos",isNullable:!1},{type:"int",name:"token_eos",isNullable:!1},{type:"int",name:"token_eot",isNullable:!1},{type:"arr_int",name:"list_tokens_eog",isNullable:!1},{type:"bool",name:"add_bos_token",isNullable:!1},{type:"bool",name:"add_eos_token",isNullable:!1},{type:"bool",name:"has_encoder",isNullable:!1},{type:"int",name:"token_decoder_start",isNullable:!1},{type:"str",name:"media_marker",isNullable:!1},{type:"bool",name:"has_image_input",isNullable:!1},{type:"bool",name:"has_audio_input",isNullable:!1},{type:"bool",name:"has_video_input",isNullable:!1},{type:"bool",name:"has_audio_output",isNullable:!1},{type:"bool",name:"has_chat",isNullable:!1},{type:"bool",name:"has_audio_stream",isNullable:!1},{type:"bool",name:"has_live_asr",isNullable:!1},{type:"bool",name:"has_audio_duplex",isNullable:!1},{type:"int",name:"audio_input_rate",isNullable:!1},{type:"int",name:"audio_output_rate",isNullable:!1},{type:"int",name:"audio_output_channels",isNullable:!1},{type:"arr_str",name:"audio_voices",isNullable:!1}]},cmpl_req:{name:"cmpl_req",structName:"glue_msg_completion_req",className:"GlueMsgCompletionReq",fields:[{type:"bool",name:"is_chat",isNullable:!1},{type:"bool",name:"is_asr",isNullable:!1},{type:"str",name:"data_json",isNullable:!1},{type:"arr_raw",name:"files",isNullable:!1}]},cmpl_res:{name:"cmpl_res",structName:"glue_msg_completion_res",className:"GlueMsgCompletionRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},embd_req:{name:"embd_req",structName:"glue_msg_embedding_req",className:"GlueMsgEmbeddingReq",fields:[{type:"str",name:"data_json",isNullable:!1},{type:"arr_raw",name:"files",isNullable:!1}]},embd_res:{name:"embd_res",structName:"glue_msg_embedding_res",className:"GlueMsgEmbeddingRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"str",name:"message",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},rrnk_req:{name:"rrnk_req",structName:"glue_msg_rerank_req",className:"GlueMsgRerankReq",fields:[{type:"str",name:"data_json",isNullable:!1}]},rrnk_res:{name:"rrnk_res",structName:"glue_msg_rerank_res",className:"GlueMsgRerankRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},sys1_req:{name:"sys1_req",structName:"glue_msg_systemone_req",className:"GlueMsgSystemoneReq",fields:[{type:"str",name:"data_json",isNullable:!1}]},sys1_res:{name:"sys1_res",structName:"glue_msg_systemone_res",className:"GlueMsgSystemoneRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},tts__req:{name:"tts__req",structName:"glue_msg_tts_req",className:"GlueMsgTtsReq",fields:[{type:"str",name:"data_json",isNullable:!1},{type:"arr_raw",name:"files",isNullable:!1}]},tts__res:{name:"tts__res",structName:"glue_msg_tts_res",className:"GlueMsgTtsRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"str",name:"message",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},rtst_req:{name:"rtst_req",structName:"glue_msg_realtime_start_req",className:"GlueMsgRealtimeStartReq",fields:[{type:"str",name:"data_json",isNullable:!1}]},rtst_res:{name:"rtst_res",structName:"glue_msg_realtime_start_res",className:"GlueMsgRealtimeStartRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"str",name:"message",isNullable:!1},{type:"int",name:"req_id",isNullable:!1}]},rtsd_req:{name:"rtsd_req",structName:"glue_msg_realtime_send_req",className:"GlueMsgRealtimeSendReq",fields:[{type:"int",name:"req_id",isNullable:!1},{type:"str",name:"data_json",isNullable:!1}]},rtsd_res:{name:"rtsd_res",structName:"glue_msg_realtime_send_res",className:"GlueMsgRealtimeSendRes",fields:[{type:"bool",name:"success",isNullable:!1}]},gres_req:{name:"gres_req",structName:"glue_msg_get_result_req",className:"GlueMsgGetResultReq",fields:[{type:"int",name:"req_id",isNullable:!1}]},gres_res:{name:"gres_res",structName:"glue_msg_get_result_res",className:"GlueMsgGetResultRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"bool",name:"has_more",isNullable:!1},{type:"bool",name:"is_error",isNullable:!1},{type:"str",name:"data_json",isNullable:!1},{type:"raw",name:"data_raw",isNullable:!1}]},cncl_req:{name:"cncl_req",structName:"glue_msg_cancel_req",className:"GlueMsgCancelReq",fields:[{type:"int",name:"req_id",isNullable:!1}]},cncl_res:{name:"cncl_res",structName:"glue_msg_cancel_res",className:"GlueMsgCancelRes",fields:[{type:"bool",name:"success",isNullable:!1}]},slsv_req:{name:"slsv_req",structName:"glue_msg_slot_save_req",className:"GlueMsgSlotSaveReq",fields:[{type:"int",name:"id_slot",isNullable:!1}]},slsv_res:{name:"slsv_res",structName:"glue_msg_slot_save_res",className:"GlueMsgSlotSaveRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"str",name:"message",isNullable:!1},{type:"int",name:"n_tokens",isNullable:!1},{type:"raw",name:"data",isNullable:!1}]},slrs_req:{name:"slrs_req",structName:"glue_msg_slot_restore_req",className:"GlueMsgSlotRestoreReq",fields:[{type:"int",name:"id_slot",isNullable:!1},{type:"raw",name:"data",isNullable:!1}]},slrs_res:{name:"slrs_res",structName:"glue_msg_slot_restore_res",className:"GlueMsgSlotRestoreRes",fields:[{type:"bool",name:"success",isNullable:!1},{type:"str",name:"message",isNullable:!1},{type:"int",name:"n_tokens",isNullable:!1}]},tokn_req:{name:"tokn_req",structName:"glue_msg_tokenize_req",className:"GlueMsgTokenizeReq",fields:[{type:"str",name:"data_json",isNullable:!1}]},tokn_res:{name:"tokn_res",structName:"glue_msg_tokenize_res",className:"GlueMsgTokenizeRes",fields:[{type:"str",name:"data_json",isNullable:!1}]},dtkn_req:{name:"dtkn_req",structName:"glue_msg_detokenize_req",className:"GlueMsgDetokenizeReq",fields:[{type:"str",name:"data_json",isNullable:!1}]},dtkn_res:{name:"dtkn_res",structName:"glue_msg_detokenize_res",className:"GlueMsgDetokenizeRes",fields:[{type:"str",name:"data_json",isNullable:!1}]},tbop_req:{name:"tbop_req",structName:"glue_msg_test_backend_ops_req",className:"GlueMsgTestBackendOpsReq",fields:[{type:"arr_str",name:"args",isNullable:!1}]},tbop_res:{name:"tbop_res",structName:"glue_msg_test_backend_ops_res",className:"GlueMsgTestBackendOpsRes",fields:[{type:"int",name:"retcode",isNullable:!1},{type:"bool",name:"success",isNullable:!1}]}},ee=new Uint8Array([71,76,85,69]),Ae=0,Ft=1,Pt=2,Tt=3,It=4,Ut=5,Lt=6,Dt=7,Ot=8,qt=9,Wt=10,at={str:It,int:Pt,float:Tt,bool:Ft,raw:Ut,arr_str:qt,arr_int:Dt,arr_float:Ot,arr_bool:Lt,arr_raw:Wt,null:Ae};function zt(t){let e=0,r=new DataView(t.buffer),n=()=>{let _=r.getUint32(e,!0);return e+=4,_},s=()=>{let _=r.getInt32(e,!0);return e+=4,_},a=()=>{let _=r.getFloat32(e,!0);return e+=4,_},l=()=>n()!==0,o=_=>{let N=_??n(),R=new TextDecoder().decode(t.slice(e,e+N));return e+=N,R},i=()=>{let _=n(),N=t.slice(e,e+_);return e+=_,N},c=_=>{let N=n(),R=new Array(N);for(let I=0;I<N;I++)R[I]=_();return R},u=()=>null,w=_=>{switch(_.type){case"str":return o();case"int":return s();case"float":return a();case"bool":return l();case"raw":return i();case"arr_str":return c(o);case"arr_int":return c(s);case"arr_float":return c(a);case"arr_bool":return c(l);case"arr_raw":return c(i);case"null":return u()}},v=t[0]===ee[0]&&t[1]===ee[1]&&t[2]===ee[2]&&t[3]===ee[3];if(e+=4,!v)throw new Error("Invalid magic number");if(n()!==rt)throw new Error("Invalid version number");let h=o(8),m=st[h];if(!m)throw new Error(`Unknown message name: ${h}`);let k={_name:h};for(let _ of m.fields){let N=n();if(N===Ae){if(!_.isNullable)throw new Error(`${h}: Expect field ${_.name} to be non-nullable`);k[_.name]=null;continue}if(N!==at[_.type])throw new Error(`${h}: Expect field ${_.name} to have type ${_.type}`);k[_.name]=w(_)}return k}function jt(t){let e=st[t._name];if(!e)throw new Error(`Unknown message name: ${t._name}`);let r=[],n=h=>{let m=new ArrayBuffer(4);new DataView(m).setUint32(0,h,!0),r.push(new Uint8Array(m))},s=h=>{let m=new ArrayBuffer(4);new DataView(m).setInt32(0,h,!0),r.push(new Uint8Array(m))},a=h=>{let m=new ArrayBuffer(4);new DataView(m).setFloat32(0,h,!0),r.push(new Uint8Array(m))},l=h=>{n(h?1:0)},o=h=>{let m=new TextEncoder().encode(h);n(m.byteLength),r.push(m)},i=h=>{n(h.byteLength),r.push(h)},c=(h,m)=>{n(h.length);for(let k of h)m(k)},u=()=>{};r.push(ee),n(rt);{let h=new TextEncoder().encode(t._name);r.push(h)}for(let h of e.fields){let m=t[h.name];if(!h.isNullable&&m==null)throw new Error(`${t._name}: Expect field ${h.name} to be non-nullable`);if(m==null){n(Ae);continue}switch(n(at[h.type]),h.type){case"str":o(m);break;case"int":s(m);break;case"float":a(m);break;case"bool":l(m);break;case"raw":i(m);break;case"arr_str":c(m,o);break;case"arr_int":c(m,s);break;case"arr_float":c(m,a);break;case"arr_bool":c(m,l);break;case"arr_raw":c(m,i);break;case"null":u();break}}let w=r.reduce((h,m)=>h+m.byteLength,0),v=new Uint8Array(w),p=0;for(let h of r)v.set(h,p),p+=h.byteLength;return v}var Sn=new TextDecoder,xe=/-(\d{5})-of-(\d{5})\.gguf(?:\?.*)?$/,Ce=t=>{let e=t.match(xe);return e?{baseURL:t.replace(xe,""),current:parseInt(e[1]),total:parseInt(e[2])}:{baseURL:t,current:1,total:1}},Bt=t=>{t.every(r=>!!r.name)&&t.length>1&&t.sort((n,s)=>{let a=Ce(n.name),l=Ce(s.name);return a.current-l.current})},Gt=t=>new Promise(e=>setTimeout(e,t)),Fe=t=>typeof document>"u"?new URL(t,self.location.href).href:new URL(t,document.baseURI).href,Pe=(t,e)=>Array(Math.max(e-String(t).length+1,0)).join("0")+t,ce=t=>t.reduce((e,r)=>e+r,0),oe=t=>!!t?.startsWith,lt="mmproj.gguf",ot="draft.gguf",Te=t=>d(void 0,null,function*(){let e;try{e=yield Rt(t)}catch{return{role:"model"}}if(e.arch==="clip")return{role:"mmproj"};if(e.type==="adapter")return{role:"lora"};if(e.arch==="dflash")return{role:"draft",spec_type:"draft-dflash"};if(e.arch==="eagle3")return{role:"draft",spec_type:"draft-eagle3"};if(e.splitCount<=1){let r=new Set,n=new Set;for(let s of e.tensorNames){let a=s.match(/^blk\.(\d+)\.(nextn\.)?/);a&&(r.add(a[1]),a[2]&&n.add(a[1]))}if(n.size>0&&[...r].every(s=>n.has(s)))return{role:"draft",spec_type:"draft-mtp"}}return{role:"model"}}),$t=(t,e,...r)=>d(void 0,[t,e,...r],function*(n,s,a=[]){let l=[],o=null,i=null,c=[...a],u=(k,_)=>{if(i)throw new Error("More than one speculative draft model is given");i={blob:k,spec_type:_}};if(s){let k=yield Te(s);u(s,k.role==="draft"?k.spec_type:"draft-simple")}for(let k of n){let _=yield Te(k);if(_.role==="mmproj"){if(o)throw new Error("More than one mmproj file is given");o=k}else _.role==="lora"?c.push(k):_.role==="draft"?u(k,_.spec_type):l.push(k)}if(l.length===0)throw new Error("No model file is given");l.length===1&&l.splice(0,1,...yield Ct(l[0])),Bt(l);let w=l.map((k,_)=>({blob:k,name:`model-${Pe(_+1,5)}-of-${Pe(l.length,5)}.gguf`})),v=o?{blob:o,name:lt}:null,p=i,h=p?{blob:p.blob,name:ot,spec_type:p.spec_type}:null,m=c.map((k,_)=>({blob:k,name:`lora-${_+1}.gguf`}));return{llm:w,mmproj:v,draft:h,loras:m,all:[...w,...v?[v]:[],...h?[{blob:h.blob,name:h.name}]:[],...m]}}),Ie=()=>(t=>d(void 0,null,function*(){try{return typeof MessageChannel<"u"&&new MessageChannel().port1.postMessage(new SharedArrayBuffer(1)),WebAssembly.validate(t)}catch{return!1}}))(new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,5,4,1,3,1,1,10,11,1,9,0,65,0,254,16,2,0,26,11])),Ht=()=>d(void 0,null,function*(){return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,3,2,1,0,10,8,1,6,0,6,64,25,11,11]))}),Jt=()=>d(void 0,null,function*(){return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11]))}),le=()=>!!WebAssembly.Suspending,Ue=()=>!!navigator.gpu,it=()=>WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,15,1,13,0,65,0,253,15,65,0,253,15,253,128,2,11])),Yt=()=>d(void 0,null,function*(){if(!(yield Ht()))throw new Error("WebAssembly runtime does not support exception handling");if(!(yield Jt()))throw new Error("WebAssembly runtime does not support SIMD")}),de=()=>!!navigator.userAgent.match(/Firefox\/([0-9\.]+)(?:\s|$)/),Vt=/^.*\.gguf(?:\?.*)?$/,Kt=t=>Vt.test(t),ct=()=>!!navigator.userAgent.match(/Version\/([0-9\._]+).*Mobile.*Safari.*/),dt=t=>{let e=URL.createObjectURL(oe(t)?new Blob([t],{type:"text/javascript"}):t);return new Worker(e,{type:"module"})},Qt=t=>(...e)=>{let r=[],n,s;return r.push(new Promise((a,l)=>{n=a,s=l})),t(...e,(a,l,o)=>{if(o){s(o);return}n([a,l]),r.push(new Promise((i,c)=>{n=i,s=c}))}),(function(){return Ne(this,null,function*(){let a;for(let l=0,o=!1;!o;l++)[a,o]=yield new J(r[l]),delete r[l],a!==void 0&&(yield a)})})()},se=t=>le()||t,Xt=()=>!le()||!it(),Le=16,De={autoMinSize:2.5*1024*1024*1024,mainMemMax:3584},ue="b12637-0b51bb2",Zt=`// Start the main llama.cpp
let wllamaMalloc;
let wllamaStart;
let wllamaAction;
let wllamaExit;
let wllamaDebug;
let wllamaRpcServe;

let Module = null;
let lastStack = '';
let isAborted = false;
let hasMultithread = false;

//////////////////////////////////////////////////////////////
// UTILS
//////////////////////////////////////////////////////////////

// send message back to main thread
const msg = (data, transfer) => postMessage(data, transfer);

// Convert CPP log into JS log
const cppLogToJSLog = (line) => {
  const matched = line.match(/@@(DEBUG|INFO|WARN|ERROR)@@(.*)/);
  return !!matched
    ? {
        level: (matched[1] === 'INFO' ? 'debug' : matched[1]).toLowerCase(),
        text: matched[2],
      }
    : { level: 'log', text: line };
};

const getHeapU8 = () => {
  const buffer = Module.wasmMemory.buffer;
  return new Uint8Array(buffer);
};

// Get module config that forwards stdout/err to main thread
const getWModuleConfig = (_argMainScriptBlob, wasmModule) => {
  var pathConfig = RUN_OPTIONS.pathConfig;
  var pthreadPoolSize = RUN_OPTIONS.nbThread;
  var argMainScriptBlob = _argMainScriptBlob;

  hasMultithread = pthreadPoolSize > 1;

  msg({
    verb: 'console.debug',
    args: [
      \`Multithread enabled: \${hasMultithread}, pthreadPoolSize: \${pthreadPoolSize}\`,
    ],
  });

  if (!pathConfig['wllama.wasm']) {
    throw new Error('"wllama.wasm" is missing in pathConfig');
  }
  return {
    noInitialRun: true,
    // wasm is compiled by main thread; onSuccess needs the module to share it with pthreads
    instantiateWasm: function (imports, onSuccess) {
      WebAssembly.instantiate(wasmModule, imports)
        .then((instance) => onSuccess(instance, wasmModule))
        .catch(handleError);
      return {};
    },
    print: function (text) {
      if (arguments.length > 1)
        text = Array.prototype.slice.call(arguments).join(' ');
      msg({ verb: 'console.log', args: [text] });
    },
    printErr: function (text) {
      if (arguments.length > 1)
        text = Array.prototype.slice.call(arguments).join(' ');
      if (text.startsWith('@@STACK@@')) {
        lastStack = text.slice('@@STACK@@'.length);
        return;
      }
      const logLine = cppLogToJSLog(text);
      msg({ verb: 'console.' + logLine.level, args: [logLine.text] });
    },
    locateFile: function (filename, basePath) {
      const p = pathConfig[filename];
      const truncate = (str) =>
        str.length > 128 ? \`\${str.substr(0, 128)}...\` : str;
      if (filename.match(/wllama\\.worker\\.js/)) {
        msg({
          verb: 'console.error',
          args: [
            '"wllama.worker.js" is removed from v2.2.1. Hint: make sure to clear browser\\'s cache.',
          ],
        });
      } else {
        msg({
          verb: 'console.debug',
          args: [\`Loading "\${filename}" from "\${truncate(p)}"\`],
        });
        return p;
      }
    },
    mainScriptUrlOrBlob: hasMultithread
      ? argMainScriptBlob
      : 'throw new Error("Multithreading is not enabled")',
    pthreadPoolSize: hasMultithread ? pthreadPoolSize : 0,
    wasmMemory: hasMultithread ? getWasmMemory() : null,
    onAbort: function (reason) {
      isAborted = true;
      rpcFailAll();
      // the reason can be an Error (for example a failed wasm instantiate)
      const message = reason?.message ?? String(reason);
      msg({ verb: 'signal.abort', args: ['abort', message, lastStack, null] });
    },
    onExit: function (code) {
      isAborted = true;
      const callstack = new Error().stack.toString();
      msg({
        verb: 'signal.abort',
        args: ['abort', 'exit(' + code + ')', callstack, null],
      });
    },
  };
};

// Get the memory to be used by wasm. (Only used in multi-thread mode)
// Because we have a weird OOM issue on iOS, we need to try some values
// See: https://github.com/emscripten-core/emscripten/issues/19144
//      https://github.com/godotengine/godot/issues/70621
const getWasmMemory = () => {
  let minBytes = 128 * 1024 * 1024;
  let maxBytes = 4096 * 1024 * 1024;
  let stepBytes = 128 * 1024 * 1024;
  while (maxBytes > minBytes) {
    try {
      const wasmMemory = new WebAssembly.Memory({
        initial: minBytes / 65536,
        maximum: maxBytes / 65536,
        shared: true,
      });
      return wasmMemory;
    } catch (e) {
      maxBytes -= stepBytes;
      continue; // retry
    }
  }
  throw new Error('Cannot allocate WebAssembly.Memory');
};

//////////////////////////////////////////////////////////////
// HEAPFS PATCH
//////////////////////////////////////////////////////////////

/**
 * By default, emscripten uses memfs. The way it works is by
 * allocating new Uint8Array in javascript heap. This is not good
 * because it requires files to be copied to wasm heap each time
 * a file is read.
 *
 * HeapFS is an alternative, which resolves this problem by
 * allocating space for file directly inside wasm heap. This
 * allows us to mmap without doing any copy.
 *
 * For llama.cpp, this is great because we use MAP_SHARED
 *
 * Ref: https://github.com/ngxson/wllama/pull/39
 * Ref: https://github.com/emscripten-core/emscripten/blob/main/src/library_memfs.js
 */

const fsNameToFile = {}; // map Name => File
const fsIdToFile = {}; // map ID => File
let currFileId = 0;

// Patch and redirect memfs calls to wllama
const patchHeapFS = () => {
  const m = Module;
  // save functions
  m.MEMFS.stream_ops._read = m.MEMFS.stream_ops.read;
  m.MEMFS.stream_ops._write = m.MEMFS.stream_ops.write;
  m.MEMFS.stream_ops._llseek = m.MEMFS.stream_ops.llseek;
  m.MEMFS.stream_ops._allocate = m.MEMFS.stream_ops.allocate;
  m.MEMFS.stream_ops._mmap = m.MEMFS.stream_ops.mmap;
  m.MEMFS.stream_ops._msync = m.MEMFS.stream_ops.msync;

  const patchStream = (stream) => {
    const name = stream.node.name;
    if (fsNameToFile[name]) {
      const f = fsNameToFile[name];
      const ptr = Number(f.ptr);
      stream.node.contents = getHeapU8().subarray(ptr, ptr + f.size);
      stream.node.usedBytes = f.size;
    }
  };

  // replace "read" functions
  m.MEMFS.stream_ops.read = function (
    stream,
    buffer,
    offset,
    length,
    position
  ) {
    patchStream(stream);
    return m.MEMFS.stream_ops._read(stream, buffer, offset, length, position);
  };
  m.MEMFS.ops_table.file.stream.read = m.MEMFS.stream_ops.read;

  // replace "llseek" functions
  m.MEMFS.stream_ops.llseek = function (stream, offset, whence) {
    patchStream(stream);
    return m.MEMFS.stream_ops._llseek(stream, offset, whence);
  };
  m.MEMFS.ops_table.file.stream.llseek = m.MEMFS.stream_ops.llseek;

  // replace "mmap" functions
  m.MEMFS.stream_ops.mmap = function (stream, length, position, prot, flags) {
    patchStream(stream);
    const name = stream.node.name;
    if (fsNameToFile[name]) {
      const f = fsNameToFile[name];
      const mmapPtr = f.ptr + position;
      return {
        ptr: mmapPtr,
        allocated: false,
      };
    } else {
      return m.MEMFS.stream_ops._mmap(stream, length, position, prot, flags);
    }
  };
  m.MEMFS.ops_table.file.stream.mmap = m.MEMFS.stream_ops.mmap;

  // mount FS
  m.FS.mkdir('/models');
  m.FS.mount(m.MEMFS, { root: '.' }, '/models');
};

// Allocate a new file in wllama heapfs, returns file ID
const heapfsAlloc = (name, size, allocBuffer) => {
  if (size < 1) {
    throw new Error('File size must be bigger than 0');
  }
  const m = Module;
  // >>> 0: a wasm32 pointer above 2GB arrives as a negative number
  const ptr = allocBuffer ? m.mmapAlloc(size) >>> 0 : 0;
  const file = {
    ptr: ptr,
    size: size,
    id: currFileId++,
  };
  fsIdToFile[file.id] = file;
  fsNameToFile[name] = file;
  return file.id;
};

// Add new file to wllama heapfs, return number of written bytes
const heapfsWrite = (id, buffer, offset) => {
  if (fsIdToFile[id]) {
    const { ptr, size } = fsIdToFile[id];
    const afterWriteByte = offset + buffer.byteLength;
    if (afterWriteByte > size) {
      throw new Error(
        \`File ID \${id} write out of bound, afterWriteByte = \${afterWriteByte} while size = \${size}\`
      );
    }
    getHeapU8().set(buffer, Number(ptr) + offset);
    return buffer.byteLength;
  } else {
    throw new Error(\`File ID \${id} not found in heapfs\`);
  }
};

//////////////////////////////////////////////////////////////
// ASYNC FILE READ
//////////////////////////////////////////////////////////////

let isAwaitReading = false;
let pendingReadPromise = null;
let pendingReadResolve = null;
let pendingReadReject = null;

const _stripModelsPrefix = (path) => path.replace(/^\\/?models\\//, '');

// reads are split in chunks of READ_CHUNK at most (postMessage cannot send an ArrayBuffer bigger than 2GB).
// Each chunk is a new ArrayBuffer, garbage once copied to the heap: small chunks keep that garbage small while loading.
// llama.cpp uploads the weights to the GPU and to rpc workers in reads of 1MB, one round trip to the main thread each,
// so sequential reads get a read-ahead that grows (8 times the read, then 4 times more each time) up to READ_CHUNK; other reads (small tensors, the loader jumps between them) get only what they ask for
const READ_CHUNK = 32 * 1024 * 1024;
let readAhead = null; // { name, offset, bytes }: the rest of the last chunk
let seqName = null; // the next sequential read is name at seqNext
let seqNext = -1;
let seqWindow = 0;

// Files of the OPFS cache are read with a sync access handle, straight into the heap: no Blob, no round trip to the main thread
// (12-25x faster on Android). It is opened when needed and closed after each wasm call, so the cache can change the file in between
const opfsFiles = {}; // name -> { path (in OPFS), size, access, failed }

// returns the number of bytes read, or -1 to read the Blob instead
const opfsRead = async (name, offset, req_size, out_ptr) => {
  const f = opfsFiles[name];
  if (!f || f.failed) return -1;
  try {
    if (!f.access) {
      let dir = await navigator.storage.getDirectory();
      for (const d of f.path.slice(0, -1))
        dir = await dir.getDirectoryHandle(d);
      const handle = await dir.getFileHandle(f.path[f.path.length - 1]);
      f.access = await handle.createSyncAccessHandle({ mode: 'read-only' });
      if (f.access.getSize() !== f.size) {
        throw new Error('the file in the cache changed');
      }
      if (!f.used) {
        f.used = true;
        msg({
          verb: 'console.debug',
          args: [\`Reading \${name} with an OPFS sync access handle\`],
        });
      }
    }
    return f.access.read(getHeapU8().subarray(out_ptr, out_ptr + req_size), {
      at: offset,
    });
  } catch (err) {
    // for example: another tab has the file open, or the browser does not have sync access handles
    f.failed = true;
    msg({
      verb: 'console.warn',
      args: [
        \`Cannot read \${name} with an OPFS sync access handle, reading the Blob instead: \${err}\`,
      ],
    });
    return -1;
  }
};

const opfsCloseAll = () => {
  for (const f of Object.values(opfsFiles)) {
    if (f.access) {
      try {
        f.access.close();
      } catch {}
      f.access = null;
    }
  }
};

// Called from EM_ASYNC_JS stub in cpp/wllama-patch.cpp (path is already a JS string)
const _wllama_js_file_read = async (path, offset, req_size, out_ptr) => {
  const name = _stripModelsPrefix(path);
  const n = await opfsRead(name, offset, req_size, out_ptr);
  if (n >= 0) return n;
  let total = 0;
  while (total < req_size) {
    const pos = offset + total;
    const left = req_size - total;
    const ra = readAhead;
    if (
      ra &&
      ra.name === name &&
      pos >= ra.offset &&
      pos < ra.offset + ra.bytes.length
    ) {
      const start = pos - ra.offset;
      const n = Math.min(left, ra.bytes.length - start);
      getHeapU8().set(ra.bytes.subarray(start, start + n), out_ptr + total);
      total += n;
      seqName = name;
      seqNext = pos + n;
      continue;
    }
    const sequential = name === seqName && pos === seqNext;
    seqWindow = sequential ? Math.max(seqWindow * 4, left * 8) : 0;
    const size = Math.min(READ_CHUNK, Math.max(left, seqWindow));
    const bytes = await readFileBytes(name, pos, size);
    const n = Math.min(left, bytes.length);
    getHeapU8().set(bytes.subarray(0, n), out_ptr + total);
    total += n;
    readAhead = bytes.length > n ? { name, offset: pos, bytes } : null;
    seqName = name;
    seqNext = pos + n;
    if (n < left && bytes.length < size) break; // end of file
  }
  return total;
};

const readFileBytes = async (name, offset, req_size) => {
  pendingReadPromise = new Promise((res, rej) => {
    pendingReadResolve = res;
    pendingReadReject = rej;
  });
  isAwaitReading = true;

  postMessage({ verb: 'fs.read_req', args: [name, offset, req_size] });

  let data;
  try {
    data = await pendingReadPromise;
  } finally {
    isAwaitReading = false;
    pendingReadPromise = null; // do not keep the read buffer alive
    pendingReadResolve = null;
    pendingReadReject = null;
  }
  return new Uint8Array(data);
};

//////////////////////////////////////////////////////////////
// MAIN CODE
//////////////////////////////////////////////////////////////

const callWrapper = (name, ret, args, isAsync) => {
  const fn = Module.cwrap(
    name,
    ret,
    args,
    isAsync ? { async: true } : undefined
  );
  return async (action, req) => {
    // console.log(\`Calling \${name} with action:\`, action, 'and req:', req);
    let result;
    try {
      if (args.length === 2) {
        result = isAsync ? await fn(action, req) : fn(action, req);
      } else {
        result = fn();
      }
    } catch (ex) {
      console.error(ex);
      throw ex;
    }
    return result;
  };
};

// re-entering the wasm while a call is suspended (JSPI / asyncify) corrupts its state, so only one call runs at a time and the rest wait in the queue
let wasmCallBusy = false;
const wasmCallQueue = [];

const runWasmCall = async (callbackId, fn) => {
  if (isAborted) {
    // the wasm is dead, fail fast instead of calling into it
    msg({ callbackId, err: 'wllama has crashed, please reload the module' });
    return;
  }
  if (wasmCallBusy) {
    wasmCallQueue.push({ callbackId, fn });
    return;
  }
  wasmCallBusy = true;
  try {
    await fn();
  } finally {
    opfsCloseAll();
    wasmCallBusy = false;
    if (isAborted) {
      // do not touch the wasm again after it aborted; the main thread already rejected the queued tasks
      wasmCallQueue.length = 0;
    } else {
      const next = wasmCallQueue.shift();
      if (next) runWasmCall(next.callbackId, next.fn);
    }
  }
};

const runAction = async (data) => {
  const { args, callbackId } = data;
  const argAction = args[0];
  const argEncodedMsg = args[1];
  try {
    // >>> 0: a wasm32 pointer above 2GB arrives as a negative number
    const inputPtr = (await wllamaMalloc(argEncodedMsg.byteLength, 0)) >>> 0;
    // copy data to wasm heap
    const inputBuffer = new Uint8Array(
      getHeapU8().buffer,
      Number(inputPtr),
      argEncodedMsg.byteLength
    );
    inputBuffer.set(argEncodedMsg, 0);
    const outputPtr = (await wllamaAction(argAction, inputPtr)) >>> 0;
    if (!Number(outputPtr)) {
      msg({
        callbackId,
        err: \`Action "\${argAction}" failed, see the native log\`,
      });
      return;
    }
    // length of output buffer is written at the first 4 bytes of input buffer
    const outputLen = new Uint32Array(
      getHeapU8().buffer,
      Number(inputPtr),
      1
    )[0];
    // copy the output buffer to JS heap
    const outputBuffer = new Uint8Array(outputLen);
    const outputSrcView = new Uint8Array(
      getHeapU8().buffer,
      Number(outputPtr),
      outputLen
    );
    outputBuffer.set(outputSrcView, 0); // copy it
    msg({ callbackId, result: outputBuffer }, [outputBuffer.buffer]);
  } catch (err) {
    handleError(err);
  }
};

function handleError(err) {
  // If WASM already aborted, onAbort already sent signal.abort; skip to avoid
  // re-reporting the resulting WebAssembly.RuntimeError as a JS exception.
  if (isAborted) return;

  const message = err ? err.message || String(err) : 'Unknown error';
  const stack = err ? err.stack || String(err) : '';
  msg({
    verb: 'signal.abort',
    args: ['exception', message, stack, err],
  });
}

onmessage = async (e) => {
  if (!e.data) return;
  const { verb, args, callbackId } = e.data;

  // fs.read_res arrives while wasm is JSPI-suspended; resolve the pending promise.
  if (verb === 'fs.read_res') {
    if (pendingReadResolve) {
      pendingReadResolve(args[0]);
    }
    return;
  }

  // Guard: while awaiting a file read, reject any other incoming task.
  if (isAwaitReading) {
    if (callbackId) {
      msg({
        callbackId,
        err: 'Worker is suspended waiting for file data (JSPI)',
      });
    }
    return;
  }

  if (!callbackId) {
    msg({ verb: 'console.error', args: ['callbackId is required', e.data] });
    return;
  }

  if (verb === 'module.init') {
    const argMainScriptBlob = args[0];
    const argUseAsyncFile = args[1];
    const argWasmModule = args[2];
    const argRpc = args[3]; // { env, channels } of the rpc workers
    try {
      Module = getWModuleConfig(argMainScriptBlob, argWasmModule);
      if (argRpc) {
        rpcSetChannels(argRpc.channels);
        // ggml-rpc does its I/O in a thread per server: send the channels to the pthread workers, and add one thread per server (the exception to the pool size rule, see README-dev.md)
        const BaseWorker = self.Worker;
        self.Worker = class extends BaseWorker {
          constructor(...a) {
            super(...a);
            this.postMessage({ cmd: 'wllamaRpc', channels: argRpc.channels });
          }
        };
        if (Module.pthreadPoolSize) {
          Module.pthreadPoolSize += argRpc.channels.length;
        }
      }
      Module.preRun = () => {
        if (argUseAsyncFile) {
          Module.ENV['USE_ASYNC_FILE'] = '1';
        }
        Object.assign(Module.ENV, argRpc?.env ?? {});
      };
      Module.onRuntimeInitialized = () => {
        // async call once module is ready
        // init FS
        patchHeapFS();
        // init cwrap
        const pointer = 'number';
        // TODO: note sure why emscripten cannot bind if there is only 1 argument
        wllamaMalloc = callWrapper('wllama_malloc', pointer, [
          'number',
          pointer,
        ]);
        wllamaStart = callWrapper('wllama_start', 'string', [], true);
        wllamaAction = callWrapper(
          'wllama_action',
          pointer,
          ['string', pointer],
          true
        );
        wllamaExit = callWrapper('wllama_exit', 'string', []);
        wllamaDebug = callWrapper('wllama_debug', 'string', []);
        wllamaRpcServe = Module.cwrap(
          'wllama_rpc_serve',
          null,
          ['number', 'number'],
          { async: true }
        );
        msg({ callbackId, result: null });
      };
      wModuleInit();
    } catch (err) {
      handleError(err);
    }
    return;
  }

  if (verb === 'fs.alloc') {
    const argFilename = args[0];
    const argSize = args[1];
    const argAllocBuffer = args[2];
    if (args[3]) {
      opfsFiles[argFilename] = {
        path: args[3],
        size: argSize,
        access: null,
        failed: false,
      };
    }
    try {
      // create blank file
      const emptyBuffer = new ArrayBuffer(0);
      Module['FS_createDataFile'](
        '/models',
        argFilename,
        emptyBuffer,
        true,
        true,
        true
      );
      // alloc data on heap
      const fileId = heapfsAlloc(argFilename, argSize, argAllocBuffer);
      msg({ callbackId, result: { fileId } });
    } catch (err) {
      handleError(err);
    }
    return;
  }

  if (verb === 'fs.write') {
    const argFileId = args[0];
    const argBuffer = args[1];
    const argOffset = args[2];
    try {
      const writtenBytes = heapfsWrite(argFileId, argBuffer, argOffset);
      msg({ callbackId, result: { writtenBytes } });
    } catch (err) {
      handleError(err);
    }
    return;
  }

  // rpc worker: serve the CPU backend to the main wasm, this call never returns
  if (verb === 'rpc.serve') {
    const [port, nThreads] = args;
    msg({ callbackId, result: null });
    wllamaRpcServe(port, nThreads).catch((err) => {
      rpcFailAll();
      handleError(err);
    });
    return;
  }

  if (verb === 'wllama.start') {
    await runWasmCall(callbackId, async () => {
      try {
        const result = await wllamaStart();
        msg({ callbackId, result });
      } catch (err) {
        handleError(err);
      }
    });
    return;
  }

  if (verb === 'wllama.action') {
    await runWasmCall(callbackId, () => runAction(e.data));
    return;
  }

  if (verb === 'wllama.exit') {
    await runWasmCall(callbackId, async () => {
      try {
        const result = await wllamaExit();
        msg({ callbackId, result });
      } catch (err) {
        handleError(err);
      }
    });
    return;
  }

  if (verb === 'wllama.debug') {
    await runWasmCall(callbackId, async () => {
      try {
        const result = await wllamaDebug();
        msg({ callbackId, result });
      } catch (err) {
        handleError(err);
      }
    });
    return;
  }
};
`,en=`let accessHandle;
let fileHandler;
let writePos = 0;
let abortController = new AbortController();

// keep the first \`offset\` bytes, the next writes go after them
async function openFile(filename, offset = 0) {
  const opfsRoot = await navigator.storage.getDirectory();
  const cacheDir = await opfsRoot.getDirectoryHandle('cache', { create: true });
  fileHandler = await cacheDir.getFileHandle(filename, { create: true });
  accessHandle = await fileHandler.createSyncAccessHandle();
  accessHandle.truncate(offset);
  writePos = offset;
}

async function writeFile(buf) {
  await writeFileAt(buf, writePos);
  writePos += buf.byteLength;
}

async function writeFileAt(buf, pos) {
  let n;
  try {
    n = accessHandle.write(buf, { at: pos });
  } catch (e) {
    // iOS Safari can close the handle in the middle of a download, open a new one and try once more
    if (e?.name !== 'InvalidStateError') throw e;
    accessHandle = await fileHandler.createSyncAccessHandle();
    n = accessHandle.write(buf, { at: pos });
  }
  // Chrome stops a file at 2000MB in an incognito window, the write returns a wrong count instead of throwing
  if (n !== buf.byteLength) {
    throw new DOMException(
      \`Cannot write past \${pos} bytes, the storage is full\`,
      'QuotaExceededError'
    );
  }
}

async function closeFile() {
  accessHandle.flush();
  accessHandle.close();
}

async function writeTextFile(filename, str) {
  await openFile(filename);
  await writeFile(new TextEncoder().encode(str));
  await closeFile();
}

const throttled = (func, delay) => {
  let lastRun = 0;
  return (...args) => {
    const now = Date.now();
    if (now - lastRun > delay) {
      lastRun = now;
      func.apply(null, args);
    }
  };
};

const assertNonNull = (val) => {
  if (val === null || val === undefined) {
    throw new Error('OPFS Worker: Assertion failed');
  }
};

// respond to main thread
const resOK = () => postMessage({ ok: true });
const resProgress = (loaded, total) =>
  postMessage({ progress: { loaded, total } });
const resErr = (err) => postMessage({ err });

onmessage = async (e) => {
  try {
    if (!e.data) return;

    /**
     * @param {Object} e.data
     *
     * Fine-control FS actions:
     * - { action: 'open', filename: 'string', offset: number }
     * - { action: 'write', buf: ArrayBuffer }
     * - { action: 'close' }
     *
     * Simple write API:
     * - { action: 'write-simple', filename: 'string', buf: ArrayBuffer }
     *
     * Download API:
     * - { action: 'download', url: 'string', filename: 'string', options: Object, metadataFileName: 'string' }
     * - { action: 'download-abort' }
     */
    const {
      action,
      filename,
      buf,
      url,
      options,
      metadataFileName,
      metadataAdditional,
    } = e.data;

    if (action === 'open') {
      assertNonNull(filename);
      await openFile(filename, e.data.offset ?? 0);
      return resOK();
    } else if (action === 'write') {
      assertNonNull(buf);
      await writeFile(buf);
      return resOK();
    } else if (action === 'write-at') {
      assertNonNull(buf);
      await writeFileAt(buf, e.data.pos);
      return resOK();
    } else if (action === 'close') {
      await closeFile();
      return resOK();
    } else if (action === 'write-simple') {
      assertNonNull(filename);
      assertNonNull(buf);
      await openFile(filename);
      await writeFile(buf);
      await closeFile();
      return resOK();
    } else if (action === 'download') {
      assertNonNull(url);
      assertNonNull(filename);
      assertNonNull(metadataFileName);
      assertNonNull(options);
      assertNonNull(options.aborted);
      abortController = new AbortController();
      if (options.aborted) abortController.abort();
      const response = await fetch(url, {
        ...options,
        signal: abortController.signal,
      });
      const contentLength = response.headers.get('content-length');
      const etag = (response.headers.get('etag') || '').replace(
        /[^A-Za-z0-9]/g,
        ''
      );
      const total = parseInt(contentLength, 10);
      const reader = response.body.getReader();
      await openFile(filename);
      let loaded = 0;
      const throttledProgress = throttled(resProgress, 100);
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        loaded += value.byteLength;
        await writeFile(value);
        throttledProgress(loaded, total);
      }
      resProgress(total, total); // 100% done
      await closeFile();
      // make sure this is in-sync with CacheEntryMetadata
      await writeTextFile(
        metadataFileName,
        JSON.stringify({
          originalURL: url,
          originalSize: total,
          etag,
          ...metadataAdditional,
        })
      );
      return resOK();
    } else if (action === 'download-abort') {
      if (abortController) {
        abortController.abort();
      }
      return;
    }

    throw new Error('OPFS Worker: Invalid action', e.data);
  } catch (err) {
    return resErr(err);
  }
};
`,tn=`// Firefox resolves WebGPU promises (onSubmittedWorkDone, mapAsync) only on a 100 ms timer: https://bugzilla.mozilla.org/show_bug.cgi?id=1870699
// A read back of a WebGPU canvas makes Firefox poll the device at once, and the poll also resolves our pending promises.
// So after each wait starts, we draw a 1x1 WebGPU canvas into a 2D canvas. See "Patches" in README-dev.md
(() => {
  if (
    typeof GPUAdapter === 'undefined' ||
    !/Firefox\\//.test(navigator.userAgent)
  ) {
    return;
  }

  let device = null;
  let gpuCanvas = null;
  let gpuCtx = null;
  let ctx2d = null;

  const requestDevice = GPUAdapter.prototype.requestDevice;
  GPUAdapter.prototype.requestDevice = async function (...args) {
    device = await requestDevice.apply(this, args);
    return device;
  };

  const poll = () => {
    if (!device) {
      return;
    }
    try {
      if (!gpuCanvas) {
        gpuCanvas = new OffscreenCanvas(1, 1);
        gpuCtx = gpuCanvas.getContext('webgpu');
        gpuCtx.configure({
          device,
          format: navigator.gpu.getPreferredCanvasFormat(),
          alphaMode: 'opaque',
        });
        ctx2d = new OffscreenCanvas(1, 1).getContext('2d');
      }
      // without new work on the canvas, Firefox gives the last frame and does not poll
      const encoder = device.createCommandEncoder();
      encoder
        .beginRenderPass({
          colorAttachments: [
            {
              view: gpuCtx.getCurrentTexture().createView(),
              loadOp: 'clear',
              storeOp: 'store',
            },
          ],
        })
        .end();
      device.queue.submit([encoder.finish()]);
      ctx2d.drawImage(gpuCanvas, 0, 0);
    } catch (e) {
      // stop polling, the waits use the 100 ms timer again
      console.warn('wllama: WebGPU poll patch disabled:', e);
      device = null;
    }
  };

  const onSubmittedWorkDone = GPUQueue.prototype.onSubmittedWorkDone;
  GPUQueue.prototype.onSubmittedWorkDone = function (...args) {
    const promise = onSubmittedWorkDone.apply(this, args);
    poll();
    return promise;
  };

  const mapAsync = GPUBuffer.prototype.mapAsync;
  GPUBuffer.prototype.mapAsync = function (...args) {
    const promise = mapAsync.apply(this, args);
    poll();
    return promise;
  };
})();
`,Oe=`// transport for ggml-rpc between wasm instances, see cpp/wllama-rpc-transport.cpp
// this code runs in the main worker and in the pthread workers: on the client, ggml-rpc does its I/O in its own thread

// a channel links the client wasm to one server wasm, see cpp/wllama-rpc-transport.cpp
// int32 header: connection id, closed connection id, head and tail of the client->server and server->client rings,
// accepted connection id, and a flag set when the server is gone
const RPC_CONN = 0;
const RPC_CLOSED = 1;
const RPC_RING_IDX = [2, 3, 4, 5];
const RPC_ACCEPTED = 6;
const RPC_FAILED = 7;
const RPC_HEADER_BYTES = 64;
const RPC_WAIT_MS = 100;
const rpcChannels = {}; // port -> channel

// main worker: Module.wasmMemory; pthread worker: the emscripten global wasmMemory
const rpcHeapU8 = () =>
  new Uint8Array(
    (typeof wasmMemory !== 'undefined' ? wasmMemory : Module.wasmMemory).buffer
  );

const rpcSetChannels = (channels) => {
  for (const { port, sab, role } of channels) {
    const cap = (sab.byteLength - RPC_HEADER_BYTES) / 2; // power of 2
    const c2s = {
      head: 2,
      tail: 3,
      data: new Uint8Array(sab, RPC_HEADER_BYTES, cap),
    };
    const s2c = {
      head: 4,
      tail: 5,
      data: new Uint8Array(sab, RPC_HEADER_BYTES + cap, cap),
    };
    rpcChannels[port] = {
      hdr: new Int32Array(sab, 0, RPC_HEADER_BYTES / 4),
      cap,
      tx: role === 'client' ? c2s : s2c,
      rx: role === 'client' ? s2c : c2s,
      served: 0,
    };
  }
};

const rpcIsOpen = (ch, conn) =>
  Atomics.load(ch.hdr, RPC_CONN) === conn &&
  Atomics.load(ch.hdr, RPC_CLOSED) !== conn &&
  Atomics.load(ch.hdr, RPC_FAILED) === 0;

const rpcWakeAll = (hdr) => {
  for (const i of [RPC_CONN, ...RPC_RING_IDX, RPC_ACCEPTED]) {
    Atomics.notify(hdr, i);
  }
};

const _wllama_rpc_has = (port) => (rpcChannels[port] ? 1 : 0);

// server: wait for the next connection from the client
// the previous connection is done here, so the rings are reset here and not by the client:
// otherwise the server could still read the new connection's data for the previous one
const _wllama_rpc_accept = (port) => {
  const ch = rpcChannels[port];
  if (!ch) return 0;
  while (true) {
    const conn = Atomics.load(ch.hdr, RPC_CONN);
    if (conn > ch.served) {
      ch.served = conn;
      for (const i of RPC_RING_IDX) Atomics.store(ch.hdr, i, 0);
      Atomics.store(ch.hdr, RPC_ACCEPTED, conn);
      Atomics.notify(ch.hdr, RPC_ACCEPTED);
      return conn;
    }
    Atomics.wait(ch.hdr, RPC_CONN, conn, RPC_WAIT_MS);
  }
};

// client: start a new connection, and wait for the server to accept it (it resets the rings)
const _wllama_rpc_connect = (port) => {
  const ch = rpcChannels[port];
  if (!ch) return 0;
  const conn = Atomics.add(ch.hdr, RPC_CONN, 1) + 1;
  // the server can be waiting for data of the previous connection
  rpcWakeAll(ch.hdr);
  while (true) {
    if (Atomics.load(ch.hdr, RPC_FAILED) !== 0) return 0;
    const accepted = Atomics.load(ch.hdr, RPC_ACCEPTED);
    // a newer connection was accepted: this one is already closed
    if (accepted >= conn) return accepted === conn ? conn : 0;
    Atomics.wait(ch.hdr, RPC_ACCEPTED, accepted, RPC_WAIT_MS);
  }
};

// head and tail count bytes and wrap at 2^31, (head - tail) | 0 is still the used size
const _wllama_rpc_send = (port, conn, ptr, size) => {
  const ch = rpcChannels[port];
  const { hdr, cap, tx } = ch;
  let done = 0;
  while (done < size) {
    if (!rpcIsOpen(ch, conn)) return 0;
    const head = Atomics.load(hdr, tx.head);
    const tail = Atomics.load(hdr, tx.tail);
    const free = cap - ((head - tail) | 0);
    if (free === 0) {
      Atomics.wait(hdr, tx.tail, tail, RPC_WAIT_MS);
      continue;
    }
    const pos = head & (cap - 1);
    const n = Math.min(free, size - done, cap - pos);
    tx.data.set(rpcHeapU8().subarray(ptr + done, ptr + done + n), pos);
    Atomics.store(hdr, tx.head, (head + n) | 0);
    Atomics.notify(hdr, tx.head);
    done += n;
  }
  return 1;
};

const _wllama_rpc_recv = (port, conn, ptr, size) => {
  const ch = rpcChannels[port];
  const { hdr, cap, rx } = ch;
  let done = 0;
  while (done < size) {
    const head = Atomics.load(hdr, rx.head);
    const tail = Atomics.load(hdr, rx.tail);
    const used = (head - tail) | 0;
    if (used === 0) {
      if (!rpcIsOpen(ch, conn)) return 0;
      Atomics.wait(hdr, rx.head, head, RPC_WAIT_MS);
      continue;
    }
    const pos = tail & (cap - 1);
    const n = Math.min(used, size - done, cap - pos);
    rpcHeapU8().set(rx.data.subarray(pos, pos + n), ptr + done);
    Atomics.store(hdr, rx.tail, (tail + n) | 0);
    Atomics.notify(hdr, rx.tail);
    done += n;
  }
  return 1;
};

const _wllama_rpc_close = (port, conn) => {
  const ch = rpcChannels[port];
  if (!ch) return;
  Atomics.store(ch.hdr, RPC_CLOSED, conn);
  rpcWakeAll(ch.hdr);
};

// server: the wasm failed, so the client fails its pending and next calls instead of waiting forever
const rpcFailAll = () => {
  for (const ch of Object.values(rpcChannels)) {
    Atomics.store(ch.hdr, RPC_FAILED, 1);
    rpcWakeAll(ch.hdr);
  }
};

// pthread workers get the channels as their first message, see the Worker wrapper in llama-cpp.js
self.addEventListener('message', (e) => {
  if (e.data?.cmd === 'wllamaRpc') {
    rpcSetChannels(e.data.channels);
    e.stopImmediatePropagation();
  }
});
`,ut=new WeakMap,nn=t=>ut.get(t),rn=class{isSupported(){var t;return typeof navigator<"u"&&"storage"in navigator&&!!((t=navigator.storage)!=null&&t.getDirectory)}read(t){return d(this,null,function*(){try{let n=yield(yield(yield ne()).getFileHandle(t)).getFile();return ut.set(n,[ht,t]),n}catch{return null}})}write(t,e,r,n=0){return d(this,null,function*(){let s=yield qe(t,n),a=e.getReader();try{for(;;){let{done:l,value:o}=yield a.read();if(l)break;yield s.write(o)}}finally{yield s.close()}})}canWriteAt(){return!0}openWriter(t,e){return d(this,null,function*(){let r=yield qe(t,e),n=Promise.resolve(),s=a=>n=n.then(a,a);return{write:(a,l)=>s(()=>r.writeAt(a,l)),close:()=>s(()=>r.close())}})}getSize(t){return d(this,null,function*(){try{return(yield(yield(yield ne()).getFileHandle(t)).getFile()).size}catch{return-1}})}list(){return d(this,null,function*(){let t=yield ne(),e=[];try{for(var r=Ke(t.entries()),n,s,a;n=!(s=yield r.next()).done;n=!1){let[l,o]=s.value;if(o.kind==="file"){let i=yield o.getFile();e.push({key:l,size:i.size})}}}catch(l){a=[l]}finally{try{n&&(s=r.return)&&(yield s.call(r))}finally{if(a)throw a[0]}}return e})}delete(t){return d(this,null,function*(){try{yield(yield ne()).removeEntry(t)}catch(e){if(e?.name!=="NotFoundError")throw e}})}},ht="cache";function ne(){return d(this,null,function*(){return(yield navigator.storage.getDirectory()).getDirectoryHandle(ht,{create:!0})})}function qe(t,e){return d(this,null,function*(){let r=dt(en),n,s;r.onmessage=l=>{l.data.ok?n(null):l.data.err&&s(l.data.err)},r.onerror=l=>{var o;return s?.((o=l.message)!=null?o:l)};let a=l=>new Promise((o,i)=>{n=o,s=i,r.postMessage(l,ct()?void 0:{transfer:"buf"in l&&l.buf?[l.buf.buffer]:[]})});return yield a({action:"open",filename:t,offset:e}),{write:l=>a({action:"write",buf:l}),writeAt:(l,o)=>a({action:"write-at",buf:o,pos:l}),close:()=>d(this,null,function*(){yield a({action:"close"}),r.terminate()})}})}var sn="fs.read_req",We="wllama_js",an=`
if (!WebAssembly.Suspending) {
  // JSPI not available - stubs that keep the import/export tables valid.
  // Suspending wraps imports: identity is fine since async imports won't be called.
  WebAssembly.Suspending = function (fn) {
    // console.log(fn.toString());
    return fn;
  };
  // promising wraps exports: must return a Promise so ccall's ret.then() works.
  WebAssembly.promising = function (fn) {
    return function (...args) {
      try {
        return Promise.resolve(fn(...args));
      } catch (e) {
        return Promise.reject(e);
      }
    };
  };
}
`,he=class{constructor(t,e,r,n){f(this,"resources"),f(this,"logger"),f(this,"suppressNativeLog"),f(this,"taskQueue",[]),f(this,"taskId",1),f(this,"resultQueue",[]),f(this,"busy",!1),f(this,"exited",!1),f(this,"exitCtrl",new AbortController),f(this,"worker"),f(this,"multiThread"),f(this,"nbThread"),f(this,"useAsyncFile"),f(this,"fileBlobs",new Map),this.resources=t,this.nbThread=e,this.multiThread=e>0,this.logger=n,this.suppressNativeLog=r,this.useAsyncFile=se(t.compat)}compileWasm(){return d(this,null,function*(){let t=this.resources.wasmPath,e=()=>fetch(t,{credentials:"same-origin",signal:this.exitCtrl.signal});if(typeof WebAssembly.compileStreaming=="function")try{return yield WebAssembly.compileStreaming(e())}catch(n){this.throwIfExited(),this.logger.warn(`wasm streaming compile failed: ${n}; falling back to ArrayBuffer instantiation`)}let r=yield e();if(!r.ok)throw new Error(`Failed to fetch wasm from ${t}`);return yield WebAssembly.compile(yield r.arrayBuffer())})}getModuleCode(t){return d(this,null,function*(){let e;if(this.resources.jsPath)if(this.resources.jsPath.code)e=this.resources.jsPath.code;else if(oe(this.resources.jsPath)){let r=yield fetch(this.resources.jsPath,{signal:this.exitCtrl.signal});if(!r.ok)throw new Error(`Failed to fetch worker code from ${this.resources.jsPath}`);e=yield r.text()}else throw new Error("No JS code provided for worker");else return this.getEmbeddedModuleCode(t);return e.includes("var Module")?e:(this.logger.warn('The worker JS has no emscripten code, using the JS embedded in the wasm file. The "worker" option of setCompat() is no longer needed.'),this.getEmbeddedModuleCode(t))})}getEmbeddedModuleCode(t){let e=WebAssembly.Module.customSections(t,We);if(e.length===0)throw new Error(`The wasm file "${this.resources.wasmPath}" does not contain the JS code ("${We}" section). Make sure the wasm file comes from the same version of wllama.`);return new TextDecoder().decode(e[0])}throwIfExited(){if(this.exited)throw new g("The model was unloaded","model_not_loaded")}moduleInit(t,e){return d(this,null,function*(){let r,n;try{r=yield this.compileWasm(),n=an+(yield this.getModuleCode(r))}catch(c){throw this.throwIfExited(),c}this.throwIfExited(),this.resources.noWebGPU&&(n='try{Object.defineProperty(WorkerNavigator.prototype,"gpu",{get:()=>({requestAdapter:async()=>null})});}catch(e){}'+n);let s=n.replace("var Module","var ___Module"),a={pathConfig:{"wllama.wasm":this.resources.wasmPath},nbThread:this.nbThread,compat:this.resources.compat},l=[`const RUN_OPTIONS = ${JSON.stringify(a)};`,tn,`function wModuleInit() { ${s}; return Module; }`,Oe,Zt].join(`;

`);this.worker=dt(l),this.worker.onmessage=this.onRecvMsg.bind(this),this.worker.onerror=this.logger.error;let o=yield this.pushTask({verb:"module.init",args:[new Blob([Oe,`;
`,n],{type:"text/javascript"}),this.useAsyncFile,r,e],callbackId:this.taskId++}),i=[];for(let c of t){let u=!this.useAsyncFile,w=yield this.fileAlloc(c.name,c.blob.size,u,this.useAsyncFile?nn(c.blob):void 0);i.push(A({id:w},c)),this.useAsyncFile&&this.fileBlobs.set(c.name,c.blob)}return this.useAsyncFile||(yield Promise.all(i.map(c=>this.fileWrite(c.id,c.blob)))),o})}wllamaStart(){return d(this,null,function*(){let t=yield this.pushTask({verb:"wllama.start",args:[],callbackId:this.taskId++});return this.parseResult(t)})}wllamaAction(t,e){return d(this,null,function*(){let r=jt(e),n=yield this.pushTask({verb:"wllama.action",args:[t,r],callbackId:this.taskId++}),s=zt(n);if(s._name==="erro_evt")throw new g(s.message,"inference_error");return s})}wllamaExit(){return d(this,null,function*(){this.worker&&this.worker.terminate(),this.exited=!0,this.exitCtrl.abort(),this.rejectAll(new g("The model was unloaded","model_not_loaded"))})}rpcServe(t,e){return d(this,null,function*(){yield this.pushTask({verb:"rpc.serve",args:[t,e],callbackId:this.taskId++})})}wllamaDebug(){return d(this,null,function*(){let t=yield this.pushTask({verb:"wllama.debug",args:[],callbackId:this.taskId++});return JSON.parse(t)})}fileAlloc(t,e,r,n){return d(this,null,function*(){return(yield this.pushTask({verb:"fs.alloc",args:[t,e,r,n],callbackId:this.taskId++})).fileId})}fileWrite(t,e){return d(this,null,function*(){let r=e.stream().getReader(),n=0;for(;;){let{done:s,value:a}=yield r.read();if(s)break;let l=a.byteLength;yield this.pushTask({verb:"fs.write",args:[t,a,n],callbackId:this.taskId++},[a.buffer]),n+=l}})}fileReadResponse(t,e,r){return d(this,null,function*(){var n;try{let s=this.fileBlobs.get(t);if(!s)throw new Error(`blob not found for name="${t}"`);let l=yield s.slice(e,e+r).arrayBuffer();this.worker.postMessage({verb:"fs.read_res",args:[l]},{transfer:[l]})}catch(s){this.logger.error("fileReadResponse failed, terminating worker:",s),(n=this.worker)==null||n.terminate(),this.worker=void 0,this.abort(`File read failed: ${s}`,s.stack||"")}})}parseResult(t){let e=JSON.parse(t);if(e&&e.error)throw new Je("Unknown error, please see console.log","");return e}pushTask(t,e){return new Promise((r,n)=>{if(this.exited){n(new g("The model was unloaded","model_not_loaded"));return}this.taskQueue.push({resolve:r,reject:n,param:t,buffers:e}),this.runTaskLoop()})}runTaskLoop(){return d(this,null,function*(){var t;if(!this.busy){for(this.busy=!0;;){let e=this.taskQueue.shift();if(!e)break;this.resultQueue.push(e),this.worker.postMessage(e.param,ct()?void 0:{transfer:(t=e.buffers)!=null?t:[]})}this.busy=!1}})}onRecvMsg(t){if(!t.data)return;let{verb:e,args:r}=t.data;if(e&&e.startsWith("console.")){if(this.suppressNativeLog)return;e.endsWith("debug")&&this.logger.debug(...r),e.endsWith("log")&&this.logger.log(...r),e.endsWith("warn")&&this.logger.warn(...r),e.endsWith("error")&&this.logger.error(...r);return}else if(e==="signal.abort"){let[l,o,i,c]=r;c&&this.logger.error(c);let u="",w=String(o).replace("Build with -sASSERTIONS for more info.","");l==="abort"?(w=`(ABORT) ${w}`,u=i.replace(/\|/g,`
`)):l==="exception"&&(u=i),this.logger.error(`Stack trace (${l}):
`+u),this.abort(w,u);return}if(e===sn){let[l,o,i]=r;this.fileReadResponse(l,o,i).catch(()=>{});return}let{callbackId:n,result:s,err:a}=t.data;if(n){let l=this.resultQueue.findIndex(o=>o.param.callbackId===n);if(l!==-1){let o=this.resultQueue.splice(l,1)[0];a?o.reject(a):o.resolve(s)}else this.logger.error(`Cannot find waiting task with callbackId = ${n}`)}}abort(t,e){this.rejectAll(new Je(t.length==0?"(unknown error)":t,e))}rejectAll(t){for(;this.resultQueue.length>0;){let e=this.resultQueue.pop();if(!e)break;e.reject(t)}for(;this.taskQueue.length>0;){let e=this.taskQueue.pop();if(!e)break;e.reject(t)}}},ve="https://huggingface.co",ln=["Q4_K_M","Q8_0"];function on(t,e){return d(this,null,function*(){var r;let n=`${ve}/api/models/${t}/tree/main?recursive=true`,s={Accept:"application/json"};e&&(s.Authorization=`Bearer ${e}`);let a=yield fetch(n,{headers:s});if(!a.ok){let l=a.statusText;try{l=(r=(yield a.json()).error)!=null?r:l}catch{}throw new Error(`HF API error (${a.status}): ${l}`)}return a.json()})}function fe(t,e){let r=e.match(/^(.+)-(\d{5})-of-(\d{5})\.gguf$/i);if(!r)return e;let n=`${r[1]}-00001-of-${r[3]}.gguf`;return t.some(s=>s.path===n)?n:e}function ze(t,e,r){let n=t.filter(s=>{if(s.type!=="file"||!s.path.toLowerCase().endsWith(".gguf"))return!1;let a=s.path.toLowerCase().includes("mmproj");return r?a:!a});if(n.length===0)return null;if(e){let s=e.toUpperCase(),a=n.find(l=>l.path.toUpperCase().includes(s));return a?fe(n,a.path):null}for(let s of ln){let a=n.find(l=>l.path.toUpperCase().includes(s));if(a)return fe(n,a.path)}return fe(n,n[0].path)}function cn(t){return d(this,null,function*(){let{repo:e,file:r,quant:n,mmprojFile:s,mmprojQuant:a,hfToken:l}=t,o=yield on(e,l),i=r??ze(o,n,!1);if(!i)throw new Error(`No GGUF file found in repo "${e}"`);let c={url:`${ve}/${e}/resolve/main/${i}`};if(s||a!==void 0){let u=s??ze(o,a,!0);u&&(c.mmprojUrl=`${ve}/${e}/resolve/main/${u}`)}if(l){let u=new URLSearchParams({token:l});c.url+=`?${u}`,c.mmprojUrl&&(c.mmprojUrl+=`?${u}`)}return c})}function dn(t,e){return d(this,null,function*(){if(!t.includes("/resolve/"))return;let r=t.replace("/resolve/","/raw/");try{let s=(yield fetch(r,{headers:e}).then(a=>a.text())).match(/^oid sha256:([0-9a-f]{64})$/m);return s?s[1]:void 0}catch{return}})}function me(t){return{algorithm:"SHA-256",value:t}}var un=class{isSupported(){var t;return typeof navigator<"u"&&typeof((t=navigator.crossOriginStorage)==null?void 0:t.getFileHandle)=="function"}read(t){return d(this,null,function*(){try{return(yield navigator.crossOriginStorage.getFileHandle(me(t))).getFile()}catch{return null}})}write(t,e){return d(this,null,function*(){let n=yield(yield navigator.crossOriginStorage.getFileHandle(me(t),{create:!0,origins:"*"})).createWritable(),s=e.getReader();try{for(;;){let{done:a,value:l}=yield s.read();if(a)break;yield n.write(l)}}finally{yield n.close()}})}getSize(t){return d(this,null,function*(){try{return(yield(yield navigator.crossOriginStorage.getFileHandle(me(t))).getFile()).size}catch{return-1}})}list(){return d(this,null,function*(){throw new Error("not implemented")})}delete(t){return d(this,null,function*(){throw new Error("not implemented")})}},hn=class{constructor(){f(this,"cos",new un),f(this,"priv",new rn)}isSupported(){return this.priv.isSupported()}read(t,e){return d(this,null,function*(){if(e?.sha256&&this.cos.isSupported()){let r=yield this.cos.read(e.sha256);if(r)return r}return this.priv.read(t)})}write(t,e,r,n=0){return d(this,null,function*(){if(r?.sha256&&this.cos.isSupported()){if(n>0)throw new Error("COS backend cannot write at an offset");yield this.cos.write(r.sha256,e)}else yield this.priv.write(t,e,void 0,n)})}canWriteAt(t){return!(t?.sha256&&this.cos.isSupported())}openWriter(t,e,r){if(!this.canWriteAt(r))throw new Error("COS backend cannot write at an offset");return this.priv.openWriter(t,e)}getSize(t,e){return d(this,null,function*(){if(e?.sha256&&this.cos.isSupported()){let r=yield this.cos.getSize(e.sha256);if(r!==-1)return r}return this.priv.getSize(t)})}list(){return d(this,null,function*(){return this.priv.list()})}delete(t){return d(this,null,function*(){return this.priv.delete(t)})}},H="__metadata__",Z="__partial__",fn=5,mn=4,pe={partsMinSize:64*1024*1024,partSize:32*1024*1024,savePrefixEvery:256*1024*1024},pn="polyfill_for_older_version";function _e(t){if(t&&t.sha256)return{sha256:t.sha256}}var _n=class{constructor(t=[new hn]){f(this,"sb");for(let e of t)if(e.isSupported()){this.sb=e;return}throw new Error("No supported storage backend found")}getNameFromURL(t){return d(this,null,function*(){return we(t,"")})}write(t,e,r){return d(this,null,function*(){yield this.sb.write(t,e),yield this.writeMetadata(t,r)})}download(t){return d(this,arguments,function*(e,r={}){var n,s,a,l,o,i,c,u,w,v,p,h,m,k,_,N;let R=yield we(e,""),I=yield dn(e,(n=r.headers)!=null?n:{}),U=I?{sha256:I}:void 0,$=(l=(a=(s=this.sb).canWriteAt)==null?void 0:a.call(s,U))!=null?l:!1,E=0,q="",G=yield this.sb.getSize(R,U);if(G!==-1){let x=yield this.readMetadata(R);if(x?.originalURL===e&&x.originalSize===G){let D=A(A({},x),(o=r.metadataAdditional)!=null?o:{});JSON.stringify(D)!==JSON.stringify(x)&&(yield this.writeMetadata(R,D));return}let b=x?null:yield this.readMetadata(`${Z}${R}`),Y=Math.min((i=b?.contiguous)!=null?i:G,G);if($&&b?.originalURL===e&&$e(b.etag)&&Y<b.originalSize)E=Y,q=b.etag;else{let D=yield fetch(e,A({method:"HEAD"},r.headers?{headers:r.headers}:{})),B=parseInt((c=D.headers.get("content-length"))!=null?c:"0",10),te=Ge(D.headers.get("etag")),ie=b?.contiguous===void 0||b.contiguous===B;if(B>0&&B===G&&ie){yield this.writeMetadata(R,A({originalURL:e,originalSize:B,etag:te,sha256:I},(u=r.metadataAdditional)!=null?u:{}));return}yield this.sb.delete(R),yield this.sb.delete(`${H}${R}`)}}let W=(w=r.retries)!=null?w:fn,z=r.progressCallback,P=0,M=0,C=0,j=E,L=E>0,T=E,S=$,y=Be(r.headers);for(;;){let x=!1;try{let b=yield fetch(e,A({headers:A(A({},y),E>0||S?{Range:`bytes=${E}-`}:{})},r.signal?{signal:r.signal}:{}));if(b.status===416&&E>0){E=0,L=!1;continue}if(!b.ok||!b.body)throw new je(`Failed to fetch ${e}: HTTP ${b.status}`);let Y=(v=b.headers.get("etag"))!=null?v:"",D=ge(b);if(E>0){if(!(b.status===206&&Y===q&&D?.start===E)&&(E=0,L=!1,b.status===206)){yield b.body.cancel();continue}}else if(b.status===206&&!D){if(yield b.body.cancel(),!S)throw new Error(`A partial response that cannot be checked: ${e}`);S=!1;continue}else if(b.status===206&&D&&D.start!==0)throw yield b.body.cancel(),new Error(`Wrong range from the server: ${e}`);q=Y,P=b.status===206?(p=D?.total)!=null?p:0:parseInt((h=b.headers.get("content-length"))!=null?h:"0",10),L=$&&$e(q)&&P>0,L&&E===0&&(yield this.sb.delete(R),yield this.writeMetadata(`${Z}${R}`,{originalURL:e,originalSize:P,etag:q})),M=E;let B=(m=r.connections)!=null?m:mn;if(L&&b.status===206&&B>1&&P-E>=pe.partsMinSize&&this.sb.openWriter){let V=0;if(yield this.downloadParts({url:e,fileKey:R,hint:U,response:b,offset:E,total:P,etag:q,connections:B,options:r,onBytes:Q=>{M+=Q;let X=Date.now();z&&X-V>100&&(V=X,z({loaded:M,total:P}))},onPrefix:Q=>T=Q}),z?.({loaded:M,total:P}),M<P)throw new Error(`Incomplete download: ${M} of ${P} bytes`);break}let te=0,ie=new TransformStream({transform(V,Q){if(M+=V.byteLength,z){let X=Date.now();X-te>100&&(te=X,z({loaded:M,total:P}))}Q.enqueue(V)},flush(){z?.({loaded:M,total:P||M})}});if(x=!0,yield this.sb.write(R,b.body.pipeThrough(ie),U,E),P>0&&M<P)throw new Error(`Incomplete download: ${M} of ${P} bytes`);break}catch(b){if(b instanceof je||((k=r.signal)==null?void 0:k.aborted)||b?.name==="QuotaExceededError"||b?.name==="NoModificationAllowedError")throw b;let D=L?yield this.sb.getSize(R,U):0,B=Math.min(D,x?M:T);if(T=B,B>j?(C=0,j=B):C++,W===0||C>W)throw b;E=Math.max(B,0),C>0&&(yield Gt(1e3*kt(2,C-1)),(_=r.signal)==null||_.throwIfAborted())}}let F=A({originalURL:e,originalSize:P||M,etag:Ge(q)},(N=r.metadataAdditional)!=null?N:{});I&&(F.sha256=I),yield this.writeMetadata(R,F),yield this.sb.delete(`${H}${Z}${R}`)})}downloadParts(t){return d(this,null,function*(){var e,r,n,s;let{url:a,fileKey:l,offset:o,total:i,etag:c}=t,u=pe.partSize,w=Math.ceil((i-o)/u),v=M=>[o+M*u,Math.min(i,o+(M+1)*u)],p=Promise.resolve(),h=M=>p=p.then(()=>this.writeMetadata(`${Z}${l}`,{originalURL:a,originalSize:i,etag:c,contiguous:M}));yield h(o),t.onPrefix(o);let m=yield this.sb.openWriter(l,o,t.hint),k=new AbortController,_=()=>k.abort();(e=t.options.signal)==null||e.addEventListener("abort",_);let N=new Array(w).fill(!1),R=0,I=o,U=M=>d(this,null,function*(){for(N[M]=!0;R<w&&N[R];)R++;let C=Math.min(i,o+R*u);t.onPrefix(C),C-I>=pe.savePrefixEvery&&(I=C,yield h(C))}),$=(M,C,j)=>d(this,null,function*(){let L=M.getReader(),T=()=>L.cancel().catch(()=>{});k.signal.addEventListener("abort",T);let S=C;try{for(;S<j;){let{done:y,value:F}=yield L.read();if(y&&k.signal.aborted)throw new DOMException("Aborted","AbortError");if(y)throw new Error(`Incomplete part: ${S} of ${j} bytes`);let x=Math.min(F.byteLength,j-S);yield m.write(S,F.subarray(0,x)),S+=x,t.onBytes(x)}}finally{k.signal.removeEventListener("abort",T),L.cancel().catch(()=>{})}}),E=1,q=()=>d(this,null,function*(){for(var M,C,j,L;E<w;){let T=E++,[S,y]=v(T),F=yield fetch(a,{headers:O(A({},Be(t.options.headers)),{Range:`bytes=${S}-${y-1}`}),signal:k.signal});if(F.status!==206||!F.body||((M=F.headers.get("etag"))!=null?M:"")!==c||((C=ge(F))==null?void 0:C.start)!==S||((j=ge(F))==null?void 0:j.total)!==i)throw(L=F.body)==null||L.cancel().catch(()=>{}),new Error(`The file changed on the server or the range is not supported: ${a}`);yield $(F.body,S,y),yield U(T)}}),W=[d(this,null,function*(){yield $(t.response.body,...v(0)),yield U(0),yield q()}),...Array.from({length:t.connections-1},q)].map(M=>M.catch(C=>{throw k.abort(),C})),z=yield Promise.allSettled(W);(r=t.options.signal)==null||r.removeEventListener("abort",_),yield m.close();let P=z.flatMap(M=>M.status==="rejected"?[M.reason]:[]);if(P.length>0)throw(n=t.options.signal)!=null&&n.aborted?t.options.signal.reason:(s=P.find(M=>M?.name!=="AbortError"))!=null?s:P[0]})}open(t){return d(this,null,function*(){let e=_e(yield this.getMetadata(t)),r=yield this.sb.read(t,e);if(r)return r;let n=yield we(t,""),s=_e(yield this.getMetadata(n));return this.sb.read(n,s)})}getSize(t){return d(this,null,function*(){let e=_e(yield this.getMetadata(t));return this.sb.getSize(t,e)})}getMetadata(t){return d(this,null,function*(){let e=yield this.readMetadata(t);if(e)return e;let r=yield this.sb.getSize(t);return r>0?{etag:pn,originalSize:r,originalURL:""}:null})}readMetadata(t){return d(this,null,function*(){let e=yield this.sb.read(`${H}${t}`);if(!e)return null;try{return yield new Response(e).json()}catch{return null}})}list(){return d(this,null,function*(){let t=yield this.sb.list(),e={};for(let{key:n}of t)if(n.startsWith(H)){let s=yield this.sb.read(n);if(s){let a=yield new Response(s).json().catch(()=>null);e[n.slice(H.length)]=a}}let r=[];for(let{key:n,size:s}of t)n.startsWith(H)||r.push({name:n,size:s,metadata:e[n]||{originalSize:s,originalURL:"",etag:""}});return r})}clear(){return d(this,null,function*(){yield this.deleteMany(()=>!0)})}delete(t){return d(this,null,function*(){let e=yield this.getNameFromURL(t);yield this.deleteMany(r=>r.name===t||r.name===e)})}deleteMany(t){return d(this,null,function*(){let e=yield this.list();for(let r of e)t(r)&&(yield this.sb.delete(r.name),yield this.sb.delete(`${H}${r.name}`),yield this.sb.delete(`${H}${Z}${r.name}`))})}writeMetadata(t,e){return d(this,null,function*(){let r=new Blob([JSON.stringify(e)],{type:"text/plain"});yield this.sb.write(`${H}${t}`,r.stream())})}},ft=_n,je=class extends Error{};function Be(t){return Object.fromEntries(Object.entries(t??{}).filter(([e])=>e.toLowerCase()!=="range"))}function Ge(t){return(t||"").replace(/[^A-Za-z0-9]/g,"")}function $e(t){return!!t&&!t.startsWith("W/")}function ge(t){var e;let r=/^bytes (\d+)-\d+\/(\d+|\*)$/.exec((e=t.headers.get("content-range"))!=null?e:"");return r?{start:parseInt(r[1],10),total:r[2]==="*"?0:parseInt(r[2],10)}:null}function we(t,e){return d(this,null,function*(){let r=yield crypto.subtle.digest("SHA-1",new TextEncoder().encode(t)),s=Array.from(new Uint8Array(r)).map(a=>a.toString(16).padStart(2,"0")).join("");return`${e}${s}_${t.split("/").pop()}`})}var gn=3;var ke=class{constructor(t,e,r,n,s={}){f(this,"modelManager"),f(this,"url"),f(this,"mmprojUrl"),f(this,"draftUrl"),f(this,"loraUrls"),f(this,"size"),f(this,"files");var a;this.modelManager=t,this.url=e,this.mmprojUrl=r,this.draftUrl=s.draftUrl,this.loraUrls=(a=s.loraUrls)!=null?a:[],n?(this.files=this.getAllFiles(n),this.size=ce(this.files.map(l=>l.metadata.originalSize))):(this.files=[],this.size=0)}open(){return d(this,null,function*(){if(this.size===-1)throw new g("Model is deleted from the cache; Call ModelManager.downloadModel to re-download the model","load_error");let t=[];for(let e of this.files){let r=yield this.modelManager.cacheManager.open(e.name);if(!r)throw new Error(`Failed to open file ${e.name}; Hint: the model may be invalid, please refresh it`);t.push(r)}return t})}validate(){let t=this.getAllUrls().length;if(this.size===-1)return"deleted";if(this.size<16||this.files.length!==t)return"invalid";for(let e of this.files)if(!e.metadata||e.metadata.originalSize!==e.size)return"invalid";return"valid"}refresh(){return d(this,arguments,function*(t={}){var e;let r=this.getAllUrls(),n=r.map((c,u)=>({url:c,index:u}));this.modelManager.logger.debug("Downloading model files:",r);let s=(e=this.modelManager.params.parallelDownloads)!=null?e:gn,a=yield this.getTotalDownloadSize(r),l=[],o=()=>d(this,null,function*(){for(;n.length>0;){let c=n.shift();if(!c)break;yield this.modelManager.cacheManager.download(c.url,O(A({},t),{metadataAdditional:{originalURL:c.url,mmprojURL:this.mmprojUrl,draftURL:this.draftUrl,loraURLs:this.loraUrls.length?this.loraUrls:void 0},progressCallback:({loaded:u})=>{var w;l[c.index]=u,(w=t.progressCallback)==null||w.call(t,{loaded:ce(l),total:a})}}))}}),i=[];for(let c=0;c<s;c++)i.push(o()),l.push(0);if(yield Promise.all(i),this.files=this.getAllFiles(yield this.modelManager.cacheManager.list()),this.files.length!==r.length)throw new Error(`Model file not found after download: ${this.url}`);this.size=this.files.reduce((c,u)=>c+u.metadata.originalSize,0)})}remove(){return d(this,null,function*(){this.files=this.getAllFiles(yield this.modelManager.cacheManager.list()),yield this.modelManager.cacheManager.deleteMany(t=>!!this.files.find(e=>e.name===t.name)),this.size=-1})}getAllUrls(){let t=[...mt.parseModelUrl(this.url)];return this.mmprojUrl&&t.push(this.mmprojUrl),this.draftUrl&&t.push(this.draftUrl),t.push(...this.loraUrls),[...new Set(t)]}getAllFiles(t){let e=[];for(let r of this.getAllUrls()){let n=t.find(s=>s.metadata.originalURL===r);n&&e.push(n)}return e}getTotalDownloadSize(t){return d(this,null,function*(){let r=(yield Promise.all(t.map(n=>fetch(n,{method:"HEAD"})))).map(n=>Number(n.headers.get("content-length")||"0"));return ce(r)})}},mt=class pt{constructor(e={}){f(this,"cacheManager"),f(this,"params"),f(this,"logger"),this.cacheManager=e.cacheManager||new ft,this.params=e,this.logger=e.logger||console}static parseModelUrl(e){var r;if(Array.isArray(e))return e;let n=/-(\d{5})-of-(\d{5})\.gguf(?:\?.*)?$/,s=e.match(/\.gguf(\?.*)?$/),a=(r=s?.[1])!=null?r:"",l=e.match(n);if(!l)return[e];let o=e.replace(n,""),i=l[2];return Array.from({length:Number(i)},(u,w)=>(w+1).toString().padStart(5,"0")).map(u=>`${o}-${u}-of-${i}.gguf${a}`)}getModels(){return d(this,arguments,function*(e={}){var r;let n=yield this.cacheManager.list(),s=[];for(let a of n){if(!a.metadata.originalURL)continue;let l=pt.parseModelUrl(a.metadata.originalURL),o=a.metadata.mmprojURL,i=l.length===1||l[0]===a.metadata.originalURL,c=a.metadata.originalURL===a.metadata.draftURL||!!((r=a.metadata.loraURLs)!=null&&r.includes(a.metadata.originalURL));i&&!c&&s.push(new ke(this,a.metadata.originalURL,o,n,{draftUrl:a.metadata.draftURL,loraUrls:a.metadata.loraURLs}))}return e.includeInvalid||(s=s.filter(a=>a.validate()==="valid")),s})}downloadModel(e){return d(this,arguments,function*(r,n={}){let s=oe(r)?{url:r}:r;if(!Kt(s.url))throw new g(`Invalid model URL: ${s.url}; URL must ends with ".gguf"`,"download_error");let a=new ke(this,s.url,s.mmprojUrl,void 0,{draftUrl:s.draftUrl,loraUrls:s.loraUrls});return a.validate()!=="valid"&&(yield a.refresh(n)),a})}getModelOrDownload(e){return d(this,arguments,function*(r,n={}){var s;let a=yield this.getModels(),l=(i,c)=>i.length===c.length&&i.every((u,w)=>u===c[w]),o=a.find(i=>{var c;return i.url===r.url&&i.mmprojUrl===r.mmprojUrl&&i.draftUrl===r.draftUrl&&l(i.loraUrls,(c=r.loraUrls)!=null?c:[])});return o?((s=n.progressCallback)==null||s.call(n,{loaded:o.size,total:o.size}),o):this.downloadModel(r,n)})}clear(){return d(this,null,function*(){yield this.cacheManager.clear()})}};var He={wasm:"https://cdn.jsdelivr.net/npm/@wllama/wllama-compat@4.0.0/wasm/wllama.wasm"},En=O(A({},console),{debug:()=>{}}),g=class extends Error{constructor(t,e="unknown_error"){super(t),f(this,"type"),this.type=e}},re=class extends Error{constructor(){super("Operation aborted"),f(this,"name","AbortError")}},Je=class extends Error{constructor(t,e){super(t),f(this,"name","RuntimeError"),f(this,"stack"),this.stack=e}},wn=t=>{let e=new Int16Array(t.length);for(let s=0;s<t.length;s++)e[s]=Math.max(-1,Math.min(1,t[s]))*32767;let r=new Uint8Array(e.buffer),n="";for(let s=0;s<r.length;s+=32768)n+=String.fromCharCode(...r.subarray(s,s+32768));return btoa(n)};var yn=8,bn=20,vn=class{constructor(t,e){this.proxy=t,this.reqId=e,f(this,"closed",!1),f(this,"pending",[]),f(this,"wakeUp",()=>{}),f(this,"sent",!1)}send(t){return d(this,null,function*(){if(!(yield this.proxy.wllamaAction("realtime_send",{_name:"rtsd_req",req_id:this.reqId,data_json:JSON.stringify(t)})).success)throw new g("Realtime session is closed","inference_error");this.sent=!0,this.wakeUp()})}appendAudio(t){return d(this,null,function*(){yield this.send({type:"input_audio_buffer.append",audio:wn(t)})})}events(){return Ne(this,null,function*(){let t=0;for(;this.pending.length>0||!this.closed;){if(this.pending.length>0){yield this.pending.shift();continue}let e=yield new J(this.proxy.wllamaAction("get_result",{_name:"gres_req",req_id:this.reqId}));e.has_more||(this.closed=!0),this.sent&&(this.sent=!1,t=0),e.data_json?(t=0,this.pending.push(...JSON.parse(e.data_json))):++t>yn&&(yield new J(new Promise(r=>{let n=setTimeout(r,bn);this.wakeUp=()=>{clearTimeout(n),r()}})))}})}close(){return d(this,null,function*(){this.closed||(this.closed=!0,this.pending=[],this.wakeUp(),yield this.proxy.wllamaAction("cancel",{_name:"cncl_req",req_id:this.reqId}))})}},_t=class Me{constructor(e,r={}){f(this,"cacheManager"),f(this,"modelManager"),f(this,"compat",null),f(this,"proxy",null),f(this,"rpcWorkers",[]),f(this,"exitCount",0),f(this,"config"),f(this,"pathConfig"),f(this,"useMultiThread",!1),f(this,"nbThreads",1),f(this,"useEmbeddings",!1),f(this,"useRerank",!1),f(this,"loadedContextInfo",null),f(this,"seed"),f(this,"bosToken",-1),f(this,"eosToken",-1),f(this,"eotToken",-1),f(this,"eogTokens",new Set),f(this,"addBosToken",!1),f(this,"addEosToken",!1),f(this,"mediaMarker"),f(this,"chatTemplate"),f(this,"metadata"),f(this,"hasEncoder",!1),f(this,"decoderStartToken",-1),f(this,"chatTemplateKwargs",{});var n,s,a;if(Yt(),!e)throw new g("AssetsPathConfig is required");this.pathConfig=e,this.config=r,this.cacheManager=(n=r.cacheManager)!=null?n:new ft,this.modelManager=(a=r.modelManager)!=null?a:new mt({cacheManager:this.cacheManager,logger:(s=r.logger)!=null?s:console,parallelDownloads:r.parallelDownloads,allowOffline:r.allowOffline}),this.setCompat("default")}logger(){var e;return(e=this.config.logger)!=null?e:console}checkModelLoaded(){if(!this.isModelLoaded())throw new g("loadModel() is not yet called","model_not_loaded")}static getLibllamaVersion(){return ue}setCompat(e,r){this.compat=e==="default"?He:e}isModelLoaded(){return!!this.proxy&&!!this.metadata}getBOS(){return this.bosToken}getEOS(){return this.eosToken}getEOT(){return this.eotToken}isTokenEOG(e){return e===this.eosToken||e===this.eotToken||this.eogTokens.has(e)}getDecoderStartToken(){return this.decoderStartToken}getModelMetadata(){return this.checkModelLoaded(),this.metadata}isMultithread(){return this.checkModelLoaded(),this.useMultiThread}getNumThreads(){return this.checkModelLoaded(),this.useMultiThread?this.nbThreads:1}isEncoderDecoderArchitecture(){return this.checkModelLoaded(),this.hasEncoder}mustAddBosToken(){return this.checkModelLoaded(),this.addBosToken}mustAddEosToken(){return this.checkModelLoaded(),this.addEosToken}getChatTemplate(){var e;return this.checkModelLoaded(),(e=this.chatTemplate)!=null?e:null}isSupportWebGPU(){return Ue()}loadModelFromUrl(e){return d(this,arguments,function*(r,n={}){var s;let a=oe(r)?{url:r}:r,o=((s=n.useCache)!=null?s:!0)?yield this.modelManager.getModelOrDownload(a,n):yield this.modelManager.downloadModel(a,n);return yield this.loadModel(o,n)})}loadModelFromHF(e){return d(this,arguments,function*(r,n={}){let s=yield cn(r);return yield this.loadModelFromUrl(s,n)})}loadModel(e){return d(this,arguments,function*(r,n={}){var s,a,l,o,i,c,u,w,v,p,h,m,k;let _;if(r instanceof ke){let y=r;_=yield y.open();let F=y.draftUrl?y.files.findIndex(x=>x.metadata.originalURL===y.draftUrl):-1;if(F>=0){let[x]=_.splice(F,1);n=O(A({},n),{spec_draft_model:(s=n.spec_draft_model)!=null?s:x})}}else _=[...r];if(_.some(y=>y.size===0))throw new g("Input model (or splits) must be non-empty Blob or File","load_error");if(!this.pathConfig.default)throw new g('"default" is missing from pathConfig',"load_error");if(this.proxy)throw new g("Module is already initialized","load_error");let N=yield Ie(),R=Math.floor((navigator.hardwareConcurrency||1)/2),I=(a=n.n_threads)!=null?a:R;this.nbThreads=I,this.useMultiThread=N&&I>1;let U=((l=n.lora_adapters)!=null?l:[]).map(y=>A({},y)),$=U.flatMap(y=>y.blob?[y.blob]:[]),E;try{E=yield $t(_,n.spec_draft_model instanceof Blob?n.spec_draft_model:void 0,$)}catch(y){throw new g(y.message,"load_error")}let q=0,G=[...U.map(y=>{var F;let x=y.blob?`/models/${E.loras[q++].name}`:y.path;if(!x)throw new g("A LoRA adapter needs a path or a blob","load_error");return{path:x,scale:(F=y.scale)!=null?F:1}}),...E.loras.slice($.length).map(y=>({path:`/models/${y.name}`,scale:1}))],W=this.getWorkerResources();n.n_gpu_layers===0?W.noWebGPU=!0:de()&&Ue()&&(W.compat||le())&&this.logger().warn("WebGPU on Firefox is slower than on other browsers, due to a Firefox bug (https://bugzilla.mozilla.org/show_bug.cgi?id=1870699). wllama works around most of it, see https://github.com/ngxson/wllama/issues/296");let z=this.pickRpcWorkers(n,W),P=n.rpc_workers===void 0?this.autoRpcMemMax(E.llm,W):void 0;this.proxy=new he(W,this.useMultiThread?I:0,(o=this.config.suppressNativeLog)!=null?o:!1,this.logger());let M=(i=n.log_level)!=null?i:2;this.config.suppressNativeLog&&(M=9999);let C=this.proxy,j=[],L=()=>d(this,null,function*(){if(this.proxy===C)yield this.exit();else{yield C.wllamaExit();for(let y of j)yield y.wllamaExit()}}),T;try{let y=yield this.startRpcWorkers(z,W,j);yield C.moduleInit(E.all,y),this.logger().debug("Calling wllamaStart...");let F=yield C.wllamaStart();if(!F.success)throw new g(`Error while calling start function, result = ${F}`);if(yield this.checkWasmVersion(F.version),this.logger().debug("Loading model..."),T=yield C.wllamaAction("load",{_name:"load_req",log_level:M,use_mmap:!se(W.compat),use_mlock:!1,n_gpu_layers:(c=n.n_gpu_layers)!=null?c:99999,token_embd_on_gpu:(u=n.token_embd_on_gpu)!=null?u:!0,rpc_mem_max:P,n_ctx:(w=n.n_ctx)!=null?w:1024,n_threads:this.useMultiThread?I:1,n_ctx_auto:!1,mmproj_path:E.mmproj?`/models/${lt}`:void 0,model_paths:E.llm.map(x=>`models/${x.name}`),embeddings:n.embeddings,offload_kqv:n.offload_kqv,n_batch:n.n_batch,n_ubatch:n.n_ubatch,pooling_type:n.pooling_type,rope_scaling_type:n.rope_scaling_type,rope_freq_base:n.rope_freq_base,rope_freq_scale:n.rope_freq_scale,yarn_ext_factor:n.yarn_ext_factor,yarn_attn_factor:n.yarn_attn_factor,yarn_beta_fast:n.yarn_beta_fast,yarn_beta_slow:n.yarn_beta_slow,yarn_orig_ctx:n.yarn_orig_ctx,cache_type_k:n.cache_type_k,cache_type_v:n.cache_type_v,n_parallel:(v=n.n_parallel)!=null?v:4,kv_unified:(p=n.kv_unified)!=null?p:!0,flash_attn:n.flash_attn,swa_full:n.swa_full,chat_template:n.chat_template,jinja:n.jinja,reasoning:n.reasoning,image_min_tokens:n.image_min_tokens,image_max_tokens:n.image_max_tokens,warmup:n.warmup,no_kv_offload:n.no_kv_offload,mmproj_offload:n.mmproj_offload,cont_batching:n.cont_batching,n_keep:n.n_keep,ctx_shift:n.ctx_shift,cache_idle_slots:n.cache_idle_slots,n_cache_reuse:n.n_cache_reuse,lora_paths:G.length?G.map(x=>x.path):void 0,lora_scales:G.length?G.map(x=>{var b;return(b=x.scale)!=null?b:1}):void 0,lora_init_without_apply:n.lora_init_without_apply,spec_draft_model:E.draft?`/models/${ot}`:n.spec_draft_model,spec_draft_ngl:n.spec_draft_ngl,spec_draft_n_max:n.spec_draft_n_max,spec_draft_n_min:n.spec_draft_n_min,spec_draft_p_min:n.spec_draft_p_min,spec_draft_threads:n.spec_draft_threads,spec_draft_threads_batch:n.spec_draft_threads_batch,spec_type:(m=n.spec_type)!=null?m:(h=E.draft)==null?void 0:h.spec_type,spec_ngram_simple_size_n:n.spec_ngram_simple_size_n,spec_ngram_simple_size_m:n.spec_ngram_simple_size_m,spec_ngram_simple_min_hits:n.spec_ngram_simple_min_hits,spec_ngram_mod_n_min:n.spec_ngram_mod_n_min,spec_ngram_mod_n_max:n.spec_ngram_mod_n_max,spec_ngram_mod_n_match:n.spec_ngram_mod_n_match,kv_overrides_keys:n.kv_overrides?Object.keys(n.kv_overrides):void 0,kv_overrides_vals:n.kv_overrides?Object.values(n.kv_overrides):void 0,reasoning_budget_tokens:n.reasoning_budget_tokens,reasoning_budget_message:n.reasoning_budget_message,reasoning_format:n.reasoning_format,skip_chat_parsing:n.skip_chat_parsing,prefill_assistant:n.prefill_assistant}),!T.success&&!T.n_rpc_workers)throw new g("Failed to load model","load_error")}catch(y){throw yield L(),y}if(!T.success){this.logger().debug(`The model does not fit in one wasm instance, using ${T.n_rpc_workers} rpc workers`);let y=this.exitCount;if(yield L(),this.exitCount!==y+1)throw new g("exit() was called while the model was loading","load_error");return yield this.loadModel(_,O(A({},n),{rpc_workers:T.n_rpc_workers}))}let S=O(A({},T),{metadata:{}});for(let y=0;y<T.metadata_key.length;y++)S.metadata[T.metadata_key[y]]=T.metadata_val[y];this.seed=n.seed,this.bosToken=S.token_bos,this.eosToken=S.token_eos,this.eotToken=S.token_eot,this.useEmbeddings=!!n.embeddings,this.useRerank=n.pooling_type=="rank",this.metadata={hparams:{nVocab:S.n_vocab,nCtxTrain:S.n_ctx_train,nEmbd:S.n_embd,nLayer:S.n_layer},meta:S.metadata},this.hasEncoder=!!S.has_encoder,this.decoderStartToken=S.token_decoder_start,this.addBosToken=S.add_bos_token,this.addEosToken=S.add_eos_token,this.chatTemplate=S.metadata["tokenizer.chat_template"],this.loadedContextInfo=S,this.eogTokens=new Set(S.list_tokens_eog),this.mediaMarker=S.media_marker,this.chatTemplateKwargs=(k=n.default_template_kwargs)!=null?k:{},this.logger().debug({loadedCtxInfo:S})})}getLoadedContextInfo(){if(this.checkModelLoaded(),!this.loadedContextInfo)throw new g("Loaded context info is not available");return A({},this.loadedContextInfo)}createEmbedding(e){return d(this,null,function*(){if(this.checkModelLoaded(),!this.useEmbeddings)throw new g("Embeddings is not enabled. Please set it via LoadModelParams.embeddings");if(e.embd_normalize!==void 0&&(!Number.isInteger(e.embd_normalize)||e.embd_normalize<-1))throw new g("embd_normalize must be an integer >= -1","inference_error");let{input:r,files:n}=this.prepareEmbeddingInput(e.input),s=yield this.proxy.wllamaAction("embedding",{_name:"embd_req",data_json:JSON.stringify(O(A({},e),{input:r})),files:n.map(a=>new Uint8Array(a))});if(!s.success)throw new g(s.message||"Model failed to start inference","inference_error");return yield this.getResponse(e,!1,s.req_id)})}createRerank(e){return d(this,null,function*(){var r,n;if(this.checkModelLoaded(),!this.useEmbeddings||!this.useRerank)throw new g("Rerank is not enabled. Please set it via LoadModelParams: embeddings = true and pooling_type = rank");let s=(r=e.top_n)!=null?r:e.documents.length,a=0,l=[];for(let o=0;o<e.documents.length;o++){let i=yield this.proxy.wllamaAction("rerank",{_name:"rrnk_req",data_json:JSON.stringify({query:e.query,document:e.documents[o]})});if(!i.success)throw new g("Model failed to start reranking","inference_error");let{score:c,tokens_evaluated:u}=yield this.getSingleResult(i.req_id,"reranking");a+=u,l.push({index:o,score:c})}return l.sort((o,i)=>i.score-o.score),{model:(n=this.getModelMetadata().meta["general.name"])!=null?n:"",object:"list",usage:{prompt_tokens:a,total_tokens:a},results:l.slice(0,s).map(({index:o,score:i})=>({index:o,relevance_score:i}))}})}createSystemOne(e){return d(this,null,function*(){this.checkModelLoaded();let r=yield this.proxy.wllamaAction("systemone",{_name:"sys1_req",data_json:JSON.stringify(e)});if(!r.success)throw new g("Model failed to start systemone","inference_error");return yield this.getSingleResult(r.req_id,"systemone")})}createSpeech(e){return d(this,null,function*(){this.checkModelLoaded();let r=this.getSpeechChunks(e,this.proxy);if(e.stream)return r;try{for(var n=Ke(r),s,a,l;s=!(a=yield n.next()).done;s=!1){let o=a.value;if(o.final)return{audio:o.audio,sample_rate:o.sample_rate}}}catch(o){l=[o]}finally{try{s&&(a=n.return)&&(yield a.call(n))}finally{if(l)throw l[0]}}throw new g("No speech result received","inference_error")})}createTranscription(e){return d(this,null,function*(){if(this.checkModelLoaded(),!this.supportInputModality("audio"))throw new g("Audio input is not supported by the loaded model","inference_error");if(e.stream&&e.onData)yield this.createCompletionImpl(e);else return e.stream?yield this.createCompletionGenerator(e):yield this.createCompletionImpl(O(A({},e),{stream:!1}))})}createRealtimeSession(){return d(this,arguments,function*(e={}){this.checkModelLoaded();let r=this.seed!==void 0?{seed:this.seed}:{},n=yield this.proxy.wllamaAction("realtime_start",{_name:"rtst_req",data_json:JSON.stringify(A(A({},r),e))});if(!n.success)throw new g(n.message||"Model failed to start realtime session","inference_error");return new vn(this.proxy,n.req_id)})}createChatCompletion(e){return d(this,null,function*(){var r;if(Object.keys(this.chatTemplateKwargs).length>0&&(e=O(A({},e),{chat_template_kwargs:A(A({},this.chatTemplateKwargs),(r=e.chat_template_kwargs)!=null?r:{})})),e.stream&&e.onData)yield this.createCompletionImpl(e);else return e.stream?yield this.createCompletionGenerator(e):yield this.createCompletionImpl(O(A({},e),{stream:!1}))})}createCompletion(e){return d(this,null,function*(){if(e.stream&&e.onData)yield this.createCompletionImpl(e);else return e.stream?yield this.createCompletionGenerator(e):yield this.createCompletionImpl(O(A({},e),{stream:!1}))})}createCompletionImpl(e){return d(this,null,function*(){this.checkModelLoaded();let r=!!e.stream,n=!!e.messages,s=!!e.file,a={};this.seed!==void 0&&(a.seed=this.seed);let l=[];if(s){let i=e,{file:c}=i,u=Re(i,["file"]);l=[c];let w={};for(let v of["stream","max_tokens","temperature"])u[v]!==void 0&&(w[v]=String(u[v]));e=A(A({},u),w)}if(n){let i=this.prepareMultimodalInput(e);e=i.params,l=i.files}let o=yield this.proxy.wllamaAction("completion",{_name:"cmpl_req",is_chat:n,is_asr:s,data_json:JSON.stringify(A(A({},e),a)),files:l.map(i=>new Uint8Array(i))});if(!o.success)throw new g("Model failed to start inference","inference_error");return yield this.getResponse(e,r,o.req_id)})}createCompletionGenerator(e){return new Promise(r=>{let n=Qt(s=>{this.createCompletionImpl(O(A({},e),{onData:a=>s(a)})).then(()=>s(void 0,!0)).catch(a=>s(void 0,!1,a))});r(n())})}supportInputModality(e){if(this.checkModelLoaded(),e==="image")return!!this.loadedContextInfo.has_image_input;if(e==="audio")return!!this.loadedContextInfo.has_audio_input;if(e==="video")return!!this.loadedContextInfo.has_video_input;throw new g("Unsupported modality: "+e,"unknown_error")}saveSlotState(e=0){return d(this,null,function*(){this.checkModelLoaded();let r=yield this.proxy.wllamaAction("slot_save",{_name:"slsv_req",id_slot:e});if(!r.success)throw new g(r.message||"Failed to save slot state","inference_error");return r.data})}restoreSlotState(e,r=0){return d(this,null,function*(){this.checkModelLoaded();let n=yield this.proxy.wllamaAction("slot_restore",{_name:"slrs_req",id_slot:r,data:e});if(!n.success)throw new g(n.message||"Failed to restore slot state","inference_error");return n.n_tokens})}tokenize(e){return d(this,arguments,function*(r,n={}){var s,a,l;this.checkModelLoaded();let o=yield this.proxy.wllamaAction("tokenize",{_name:"tokn_req",data_json:JSON.stringify({content:r,add_special:(s=n.addSpecial)!=null?s:!1,parse_special:(a=n.parseSpecial)!=null?a:!0,with_pieces:(l=n.withPieces)!=null?l:!1})});return JSON.parse(o.data_json).tokens})}detokenize(e){return d(this,null,function*(){this.checkModelLoaded();let r=yield this.proxy.wllamaAction("detokenize",{_name:"dtkn_req",data_json:JSON.stringify({tokens:e})});return JSON.parse(r.data_json).content})}exit(){return d(this,null,function*(){this.exitCount++;let e=this.proxy,r=this.rpcWorkers;this.proxy=null,this.rpcWorkers=[],yield e?.wllamaExit();for(let n of r)yield n.wllamaExit()})}pickRpcWorkers(e,r){if(e.rpc_workers!==void 0){let n=e.rpc_workers;if(!Number.isInteger(n)||n<0||n>Le)throw new g(`rpc_workers must be an integer from 0 to ${Le}`,"load_error");if(e.rpc_workers>0&&!this.useMultiThread)throw new g("rpc_workers needs multi-thread, see the Cross-Origin headers in README","load_error");if(e.rpc_workers>0&&!se(r.compat))throw new g(Me.RPC_NEEDS_ASYNC_READ,"load_error");return e.rpc_workers}return 0}autoRpcMemMax(e,r){let n=e.reduce((s,a)=>s+a.blob.size,0);if(!(n<De.autoMinSize)){if(!se(r.compat)){if(n>=Qe.maxFileSize)throw new g(Me.RPC_NEEDS_ASYNC_READ,"load_error");return}return this.useMultiThread?De.mainMemMax:void 0}}startRpcWorkers(e,r,n){return d(this,null,function*(){var s;if(e<=0)return;let a=16*1024*1024,l=64,o=this.useMultiThread?this.nbThreads:0,i=[];for(let u=0;u<e;u++){let w=5001+u,v=new SharedArrayBuffer(l+2*a),p=new he(O(A({},r),{noWebGPU:!0}),o,(s=this.config.suppressNativeLog)!=null?s:!1,this.logger());this.rpcWorkers.push(p),n.push(p),yield p.moduleInit([],{env:{},channels:[{port:w,sab:v,role:"server"}]}),yield p.rpcServe(w,Math.max(o,1)),i.push({port:w,sab:v,role:"client"})}return{env:{WLLAMA_RPC_SERVERS:i.map(u=>`127.0.0.1:${u.port}`).join(",")},channels:i}})}testBackendOps(){return d(this,arguments,function*(e=[]){var r;if(!this.pathConfig.default)throw new g('"default" is missing from pathConfig',"load_error");if(!(yield Ie()))throw new g("Multi-threading is required to run backend ops tests, but it is not supported in the current environment.");let n=new he(this.getWorkerResources(),0,(r=this.config.suppressNativeLog)!=null?r:!1,this.logger());try{yield n.moduleInit([]);let s=yield n.wllamaStart();if(!s.success)throw new g(`Error while calling start function, result = ${s}`);let a=yield n.wllamaAction("test_backend_ops",{_name:"tbop_req",args:["test-backend-ops",...e]});return{retcode:a.retcode,success:a.success}}finally{yield n.wllamaExit()}})}_getDebugInfo(){return d(this,null,function*(){return this.checkModelLoaded(),yield this.proxy.wllamaDebug()})}jsonDecode(e){try{return JSON.parse(e)}catch{throw this.logger().error("Failed to parse JSON:",e),new g("Failed to parse model output","inference_error")}}replaceMedia(e,r){return e.map(n=>{if(n.type==="text")return n;if(!this.mediaMarker)throw new g("Media marker is undefined","inference_error");return r.push(n.data),{type:"text",text:this.mediaMarker}})}prepareMultimodalInput(e){let r=e.messages,n=[],s=[];for(let a of r)Array.isArray(a.content)?n.push(O(A({},a),{content:this.replaceMedia(a.content,s)})):n.push(a);return{params:O(A({},e),{messages:n}),files:s}}prepareEmbeddingInput(e){let r=[],n=o=>typeof o=="object"&&o!==null&&"type"in o&&(o.type==="text"||o.type==="image"),s=o=>Array.isArray(o)&&o.length>0&&o.every(n),a=o=>{if(o.some(c=>c.type==="text"&&typeof c.text!="string"))throw new g('Text input must contain a string in "text"',"inference_error");let i=this.replaceMedia(o,r).map(c=>c.text).join("");if(i.length===0)throw new g("Input content cannot be empty","inference_error");return i},l=e;if(s(e)?l=a(e):Array.isArray(e)&&e.length>0&&e.every(s)&&(l=e.map(a)),r.length>0&&!this.supportInputModality("image"))throw new g("Image input is not supported by the loaded model","inference_error");return{input:l,files:r}}cancelRequest(e){return d(this,null,function*(){try{yield this.proxy.wllamaAction("cancel",{_name:"cncl_req",req_id:e})}catch(r){this.logger().warn("Failed to cancel request",e,r)}})}getSpeechChunks(e,r){return Ne(this,null,function*(){let n=e,{speaker_ref:s,abortSignal:a}=n,l=Re(n,["speaker_ref","abortSignal"]);if(a?.aborted)throw new re;if(this.proxy!==r)throw new g("The model of this speech stream is not loaded anymore","inference_error");let o=this.seed!==void 0?{seed:this.seed}:{},i=yield new J(r.wllamaAction("tts",{_name:"tts__req",data_json:JSON.stringify(A(A({},o),l)),files:s?[new Uint8Array(s)]:[]}));if(!i.success)throw new g(i.message||"Model failed to start speech generation","inference_error");let c=i.req_id,u=()=>d(this,null,function*(){this.proxy===r&&(yield this.cancelRequest(c))}),w=()=>void u();a?.addEventListener("abort",w,{once:!0});let v=!1;try{for(;;){if(a?.aborted)throw new re;let p=yield new J(r.wllamaAction("get_result",{_name:"gres_req",req_id:c}));if(a?.aborted)throw new re;if(v=!p.has_more,p.data_json){let h=this.jsonDecode(p.data_json);if(p.is_error)throw new g(h.message||"Unknown speech error","inference_error");yield{audio:p.data_raw.slice().buffer,sample_rate:h.sample_rate,final:h.final}}if(v)return}}finally{a?.removeEventListener("abort",w),v||(yield new J(u()))}})}getSingleResult(e,r){return d(this,null,function*(){let n=!1;try{for(;;){let s=yield this.proxy.wllamaAction("get_result",{_name:"gres_req",req_id:e}),a=s.data_json;if(a&&a.length>0){if(s.is_error){let l=this.jsonDecode(a);throw new g(l.message||`Unknown ${r} error`,"inference_error")}return n=!0,this.jsonDecode(a)}if(!s.has_more){n=!0;break}}throw new g(`No ${r} result received`,"inference_error")}finally{n||(yield this.cancelRequest(e))}})}getResponse(e,r,n){return d(this,null,function*(){var s,a;let l=null,o=!1;try{for(;;){if((s=e.abortSignal)!=null&&s.aborted)throw new re;let i=yield this.proxy.wllamaAction("get_result",{_name:"gres_req",req_id:n}),c=i.data_json;if(!c||c.length===0){if(i.has_more)continue;o=!0;break}if(c=="null")continue;let u=this.jsonDecode(c);if(l=u,i.is_error)throw this.logger().error("Model returned an error:",u),new g(u.message||"Unknown inference error","inference_error");if(r){Array.isArray(u)||(u=[u]);for(let w of u)(a=e.onData)==null||a.call(e,w),l=w}if(!i.has_more){o=!0;break}}}finally{o||(yield this.cancelRequest(n))}return l})}checkWasmVersion(e){return d(this,null,function*(){let r=s=>s?.split("-").pop();if(r(e)===r(ue))return;let n=`wasm file version (${e??"unknown"}) does not match the expected version (${ue})`;if(this.config.skipVersionCheck){this.logger().warn(n);return}throw yield this.exit(),new g(`${n}. Use the wasm file from the same release, or set skipVersionCheck to ignore this error`,"version_mismatch")})}getWorkerResources(){let e={wasmPath:Fe(this.pathConfig.default),compat:!1};return(de()?!it():Xt())&&(this.compat?(this.compat.wasm===He.wasm&&(this.logger().warn("Compatibility mode is activated, using resources from CDN. To use local resources, please refer to @wllama/wllama-compat package."),this.logger().warn("IMPORTANT: Performance will be significantly degraded in compatibility mode.")),e.wasmPath=Fe(this.compat.wasm),e.jsPath=this.compat.worker,e.compat=!0):this.logger().warn("Not using compat mode, the browser does not support JSPI or wasm relaxed SIMD: WebGPU and models over 4GB are disabled")),de()&&!le()&&this.logger().warn('This version of Firefox does not support JSPI, WebGPU and models over 4GB are disabled. Consider updating it, or enabling "javascript.options.wasm_js_promise_integration" in "about:config".'),e}};f(_t,"RPC_NEEDS_ASYNC_READ","The model does not fit in one wasm instance (4GB): rpc workers need a browser with JSPI, or the compat build (see setCompat)");var gt=_t;var kn="https://huggingface.co/unsloth/Qwen3.5-0.8B-GGUF/resolve/6ab461498e2023f6e3c1baea90a8f0fe38ab64d0/Qwen3.5-0.8B-Q4_K_M.gguf",Mn="https://cdn.jsdelivr.net/npm/@wllama/wllama@4.0.0/esm/wasm/wllama.wasm",wt="WASM CPU",Ee,Se=!1,K=(t,e={})=>self.postMessage({kind:t,...e});async function Nn(m){K("status",{text:"Loading Qwen3.5\u20110.8B \xB7 about 545 MB on first use"});/* WebGPU (Jero 2026-11-30): use the GPU when the browser offers a real adapter, else WASM CPU. Base model AND LoRA adapters run on the same path. */ let useGPU=false;try{if(typeof navigator!=="undefined"&&navigator.gpu){const ad=await navigator.gpu.requestAdapter();useGPU=!!ad;}}catch(e){useGPU=false;}const loraUrls=[];let t=-1;const loadOpts={n_ctx:4096,n_threads:2,n_gpu_layers:useGPU?99999:0,reasoning_budget_tokens:128,progressCallback({loaded:r,total:n}){if(!n)return;let s=Math.round(r/n*100);s!==t&&(t=s,K("status",{text:s>=100?"Opening the local model\u2026":"Downloading Qwen3.5\u20110.8B \xB7 "+s+"%"}))}};let e=new gt({default:Mn},{allowOffline:!0,suppressNativeLog:!0});e.setCompat("default");try{await e.loadModelFromUrl({url:kn,loraUrls:loraUrls},loadOpts);}catch(err){if(!useGPU)throw err;K("status",{text:"WebGPU load failed \u2014 retrying on WASM CPU\u2026"});e=new gt({default:Mn},{allowOffline:!0,suppressNativeLog:!0});e.setCompat("default");await e.loadModelFromUrl({url:kn,loraUrls:loraUrls},Object.assign({},loadOpts,{n_gpu_layers:0}));useGPU=false;}wt=useGPU?"WebGPU":"WASM CPU";Ee=e;K("ready",{device:wt,codeedit:!!(m&&m.codeedit)});}async function An(t){if(!Ee)throw new Error("Load the model before generating a reply.");const M=t.messages||t,MT=t.maxTokens||512,NT=t.thinking===!1;let e,r="",o="";if(NT){e=await Ee.createChatCompletion({messages:M,stream:!0,max_tokens:MT,temperature:.25,chat_template_kwargs:{enable_thinking:!1}});for await(let n of e){let s=n.choices[0]?.delta?.content;s&&(r+=s,K("token",{text:s}))}}else{e=await Ee.createChatCompletion({messages:M,stream:!0,max_tokens:512,temperature:.25,chat_template_kwargs:{enable_thinking:!0}});for await(let n of e){let s=n.choices[0]?.delta,c=s?.content,rc=s?.reasoning_content;c&&(r+=c,K("token",{text:c}));rc&&(o+=rc,K("thinking",{text:rc}))}if(!r.trim()){let e2=await Ee.createChatCompletion({messages:M,stream:!0,max_tokens:256,temperature:.25,chat_template_kwargs:{enable_thinking:!1}});for await(let n of e2){let s=n.choices[0]?.delta?.content;s&&(r+=s,K("token",{text:s}))}}}if(!r.trim())throw new Error("The model returned an empty reply.");K("done",{text:r.trim(),thinking:o,device:wt})}self.onmessage=async({data:t})=>{if(!Se){Se=!0;try{t.kind==="load"&&await Nn(t),t.kind==="generate"&&await An(t)}catch(e){K("error",{phase:t.kind,text:e instanceof Error?e.message:String(e)})}finally{Se=!1}}};
