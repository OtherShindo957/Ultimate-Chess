(()=>{function e(e,t,n,r){Object.defineProperty(e,t,{get:n,set:r,enumerable:!0,configurable:!0})}function t(e){return e&&e.__esModule?e.default:e}class n{constructor(){this.chunkedMTU=16300,this._dataCount=1,this.chunk=e=>{let t=[],n=e.byteLength,r=Math.ceil(n/this.chunkedMTU),i=0,s=0;for(;s<n;){let o=Math.min(n,s+this.chunkedMTU),a=e.slice(s,o),c={__peerData:this._dataCount,n:i,data:a,total:r};t.push(c),s=o,i++}return this._dataCount++,t}}}class r{append_buffer(e){this.flush(),this._parts.push(e)}append(e){this._pieces.push(e)}flush(){if(this._pieces.length>0){let e=new Uint8Array(this._pieces);this._parts.push(e),this._pieces=[]}}toArrayBuffer(){let e=[];for(let t of this._parts)e.push(t);return function(e){let t=0;for(let n of e)t+=n.byteLength;let n=new Uint8Array(t),r=0;for(let t of e){let e=new Uint8Array(t.buffer,t.byteOffset,t.byteLength);n.set(e,r),r+=t.byteLength}return n}(e).buffer}constructor(){this.encoder=new TextEncoder,this._pieces=[],this._parts=[]}}function i(e){return new o(e).unpack()}function s(e){let t=new a,n=t.pack(e);return n instanceof Promise?n.then(()=>t.getBuffer()):t.getBuffer()}class o{unpack(){let e,t=this.unpack_uint8();if(t<128)return t;if((224^t)<32)return(224^t)-32;if((e=160^t)<=15)return this.unpack_raw(e);if((e=176^t)<=15)return this.unpack_string(e);if((e=144^t)<=15)return this.unpack_array(e);if((e=128^t)<=15)return this.unpack_map(e);switch(t){case 192:return null;case 193:case 212:case 213:case 214:case 215:return;case 194:return!1;case 195:return!0;case 202:return this.unpack_float();case 203:return this.unpack_double();case 204:return this.unpack_uint8();case 205:return this.unpack_uint16();case 206:return this.unpack_uint32();case 207:return this.unpack_uint64();case 208:return this.unpack_int8();case 209:return this.unpack_int16();case 210:return this.unpack_int32();case 211:return this.unpack_int64();case 216:return e=this.unpack_uint16(),this.unpack_string(e);case 217:return e=this.unpack_uint32(),this.unpack_string(e);case 218:return e=this.unpack_uint16(),this.unpack_raw(e);case 219:return e=this.unpack_uint32(),this.unpack_raw(e);case 220:return e=this.unpack_uint16(),this.unpack_array(e);case 221:return e=this.unpack_uint32(),this.unpack_array(e);case 222:return e=this.unpack_uint16(),this.unpack_map(e);case 223:return e=this.unpack_uint32(),this.unpack_map(e)}}unpack_uint8(){let e=255&this.dataView[this.index];return this.index++,e}unpack_uint16(){let e=this.read(2),t=(255&e[0])*256+(255&e[1]);return this.index+=2,t}unpack_uint32(){let e=this.read(4),t=((256*e[0]+e[1])*256+e[2])*256+e[3];return this.index+=4,t}unpack_uint64(){let e=this.read(8),t=((((((256*e[0]+e[1])*256+e[2])*256+e[3])*256+e[4])*256+e[5])*256+e[6])*256+e[7];return this.index+=8,t}unpack_int8(){let e=this.unpack_uint8();return e<128?e:e-256}unpack_int16(){let e=this.unpack_uint16();return e<32768?e:e-65536}unpack_int32(){let e=this.unpack_uint32();return e<0x80000000?e:e-0x100000000}unpack_int64(){let e=this.unpack_uint64();return e<0x8000000000000000?e:e-0xffffffffffffffff}unpack_raw(e){if(this.length<this.index+e)throw Error(`BinaryPackFailure: index is out of range ${this.index} ${e} ${this.length}`);let t=this.dataBuffer.slice(this.index,this.index+e);return this.index+=e,t}unpack_string(e){let t,n,r=this.read(e),i=0,s="";for(;i<e;)(t=r[i])<160?(n=t,i++):(192^t)<32?(n=(31&t)<<6|63&r[i+1],i+=2):(224^t)<16?(n=(15&t)<<12|(63&r[i+1])<<6|63&r[i+2],i+=3):(n=(7&t)<<18|(63&r[i+1])<<12|(63&r[i+2])<<6|63&r[i+3],i+=4),s+=String.fromCodePoint(n);return this.index+=e,s}unpack_array(e){let t=Array(e);for(let n=0;n<e;n++)t[n]=this.unpack();return t}unpack_map(e){let t={};for(let n=0;n<e;n++)t[this.unpack()]=this.unpack();return t}unpack_float(){let e=this.unpack_uint32();return(0==e>>31?1:-1)*(8388607&e|8388608)*2**((e>>23&255)-127-23)}unpack_double(){let e=this.unpack_uint32(),t=this.unpack_uint32(),n=(e>>20&2047)-1023;return(0==e>>31?1:-1)*((1048575&e|1048576)*2**(n-20)+t*2**(n-52))}read(e){let t=this.index;if(t+e<=this.length)return this.dataView.subarray(t,t+e);throw Error("BinaryPackFailure: read index out of range")}constructor(e){this.index=0,this.dataBuffer=e,this.dataView=new Uint8Array(this.dataBuffer),this.length=this.dataBuffer.byteLength}}class a{getBuffer(){return this._bufferBuilder.toArrayBuffer()}pack(e){if("string"==typeof e)this.pack_string(e);else if("number"==typeof e)Math.floor(e)===e?this.pack_integer(e):this.pack_double(e);else if("boolean"==typeof e)!0===e?this._bufferBuilder.append(195):!1===e&&this._bufferBuilder.append(194);else if(void 0===e)this._bufferBuilder.append(192);else if("object"==typeof e)if(null===e)this._bufferBuilder.append(192);else{let t=e.constructor;if(e instanceof Array){let t=this.pack_array(e);if(t instanceof Promise)return t.then(()=>this._bufferBuilder.flush())}else if(e instanceof ArrayBuffer)this.pack_bin(new Uint8Array(e));else if("BYTES_PER_ELEMENT"in e)this.pack_bin(new Uint8Array(e.buffer,e.byteOffset,e.byteLength));else if(e instanceof Date)this.pack_string(e.toString());else if(e instanceof Blob)return e.arrayBuffer().then(e=>{this.pack_bin(new Uint8Array(e)),this._bufferBuilder.flush()});else if(t==Object||t.toString().startsWith("class")){let t=this.pack_object(e);if(t instanceof Promise)return t.then(()=>this._bufferBuilder.flush())}else throw Error(`Type "${t.toString()}" not yet supported`)}else throw Error(`Type "${typeof e}" not yet supported`);this._bufferBuilder.flush()}pack_bin(e){let t=e.length;if(t<=15)this.pack_uint8(160+t);else if(t<=65535)this._bufferBuilder.append(218),this.pack_uint16(t);else if(t<=0xffffffff)this._bufferBuilder.append(219),this.pack_uint32(t);else throw Error("Invalid length");this._bufferBuilder.append_buffer(e)}pack_string(e){let t=this._textEncoder.encode(e),n=t.length;if(n<=15)this.pack_uint8(176+n);else if(n<=65535)this._bufferBuilder.append(216),this.pack_uint16(n);else if(n<=0xffffffff)this._bufferBuilder.append(217),this.pack_uint32(n);else throw Error("Invalid length");this._bufferBuilder.append_buffer(t)}pack_array(e){let t=e.length;if(t<=15)this.pack_uint8(144+t);else if(t<=65535)this._bufferBuilder.append(220),this.pack_uint16(t);else if(t<=0xffffffff)this._bufferBuilder.append(221),this.pack_uint32(t);else throw Error("Invalid length");let n=r=>{if(r<t){let t=this.pack(e[r]);return t instanceof Promise?t.then(()=>n(r+1)):n(r+1)}};return n(0)}pack_integer(e){if(e>=-32&&e<=127)this._bufferBuilder.append(255&e);else if(e>=0&&e<=255)this._bufferBuilder.append(204),this.pack_uint8(e);else if(e>=-128&&e<=127)this._bufferBuilder.append(208),this.pack_int8(e);else if(e>=0&&e<=65535)this._bufferBuilder.append(205),this.pack_uint16(e);else if(e>=-32768&&e<=32767)this._bufferBuilder.append(209),this.pack_int16(e);else if(e>=0&&e<=0xffffffff)this._bufferBuilder.append(206),this.pack_uint32(e);else if(e>=-0x80000000&&e<=0x7fffffff)this._bufferBuilder.append(210),this.pack_int32(e);else if(e>=-0x8000000000000000&&e<=0x8000000000000000)this._bufferBuilder.append(211),this.pack_int64(e);else if(e>=0&&e<=0xffffffffffffffff)this._bufferBuilder.append(207),this.pack_uint64(e);else throw Error("Invalid integer")}pack_double(e){let t=0;e<0&&(t=1,e=-e);let n=Math.floor(Math.log(e)/Math.LN2),r=Math.floor((e/2**n-1)*0x10000000000000),i=t<<31|n+1023<<20|r/0x100000000&1048575;this._bufferBuilder.append(203),this.pack_int32(i),this.pack_int32(r%0x100000000)}pack_object(e){let t=Object.keys(e),n=t.length;if(n<=15)this.pack_uint8(128+n);else if(n<=65535)this._bufferBuilder.append(222),this.pack_uint16(n);else if(n<=0xffffffff)this._bufferBuilder.append(223),this.pack_uint32(n);else throw Error("Invalid length");let r=n=>{if(n<t.length){let i=t[n];if(e.hasOwnProperty(i)){this.pack(i);let t=this.pack(e[i]);if(t instanceof Promise)return t.then(()=>r(n+1))}return r(n+1)}};return r(0)}pack_uint8(e){this._bufferBuilder.append(e)}pack_uint16(e){this._bufferBuilder.append(e>>8),this._bufferBuilder.append(255&e)}pack_uint32(e){let t=0|e;this._bufferBuilder.append((0xff000000&t)>>>24),this._bufferBuilder.append((0xff0000&t)>>>16),this._bufferBuilder.append((65280&t)>>>8),this._bufferBuilder.append(255&t)}pack_uint64(e){let t=e/0x100000000,n=e%0x100000000;this._bufferBuilder.append((0xff000000&t)>>>24),this._bufferBuilder.append((0xff0000&t)>>>16),this._bufferBuilder.append((65280&t)>>>8),this._bufferBuilder.append(255&t),this._bufferBuilder.append((0xff000000&n)>>>24),this._bufferBuilder.append((0xff0000&n)>>>16),this._bufferBuilder.append((65280&n)>>>8),this._bufferBuilder.append(255&n)}pack_int8(e){this._bufferBuilder.append(255&e)}pack_int16(e){this._bufferBuilder.append((65280&e)>>8),this._bufferBuilder.append(255&e)}pack_int32(e){this._bufferBuilder.append(e>>>24&255),this._bufferBuilder.append((0xff0000&e)>>>16),this._bufferBuilder.append((65280&e)>>>8),this._bufferBuilder.append(255&e)}pack_int64(e){let t=Math.floor(e/0x100000000),n=e%0x100000000;this._bufferBuilder.append((0xff000000&t)>>>24),this._bufferBuilder.append((0xff0000&t)>>>16),this._bufferBuilder.append((65280&t)>>>8),this._bufferBuilder.append(255&t),this._bufferBuilder.append((0xff000000&n)>>>24),this._bufferBuilder.append((0xff0000&n)>>>16),this._bufferBuilder.append((65280&n)>>>8),this._bufferBuilder.append(255&n)}constructor(){this._bufferBuilder=new r,this._textEncoder=new TextEncoder}}"use strict";let c=!0,p=!0;function d(e,t,n){let r=e.match(t);return r&&r.length>=n&&parseInt(r[n],10)}function l(e,t,n){if(!e.RTCPeerConnection)return;let r=e.RTCPeerConnection.prototype,i=r.addEventListener;r.addEventListener=function(e,r){if(e!==t)return i.apply(this,arguments);let s=e=>{let t=n(e);t&&(r.handleEvent?r.handleEvent(t):r(t))};return this._eventMap=this._eventMap||{},this._eventMap[t]||(this._eventMap[t]=new Map),this._eventMap[t].set(r,s),i.apply(this,[e,s])};let s=r.removeEventListener;r.removeEventListener=function(e,n){if(e!==t||!this._eventMap||!this._eventMap[t]||!this._eventMap[t].has(n))return s.apply(this,arguments);let r=this._eventMap[t].get(n);return this._eventMap[t].delete(n),0===this._eventMap[t].size&&delete this._eventMap[t],0===Object.keys(this._eventMap).length&&delete this._eventMap,s.apply(this,[e,r])},Object.defineProperty(r,"on"+t,{get(){return this["_on"+t]},set(e){this["_on"+t]&&(this.removeEventListener(t,this["_on"+t]),delete this["_on"+t]),e&&this.addEventListener(t,this["_on"+t]=e)},enumerable:!0,configurable:!0})}function h(e){return"boolean"!=typeof e?Error("Argument type: "+typeof e+". Please use a boolean."):(c=e,e?"adapter.js logging disabled":"adapter.js logging enabled")}function u(e){return"boolean"!=typeof e?Error("Argument type: "+typeof e+". Please use a boolean."):(p=!e,"adapter.js deprecation warnings "+(e?"disabled":"enabled"))}function f(){"object"==typeof window&&(c||"undefined"!=typeof console&&"function"==typeof console.log&&console.log.apply(console,arguments))}function m(e,t){p&&console.warn(e+" is deprecated, please use "+t+" instead.")}function _(e){return"[object Object]"===Object.prototype.toString.call(e)}function g(e,t,n){let r=n?"outbound-rtp":"inbound-rtp",i=new Map;if(null===t)return i;let s=[];return e.forEach(e=>{"track"===e.type&&e.trackIdentifier===t.id&&s.push(e)}),s.forEach(t=>{e.forEach(n=>{n.type===r&&n.trackId===t.id&&function e(t,n,r){!n||r.has(n.id)||(r.set(n.id,n),Object.keys(n).forEach(i=>{i.endsWith("Id")?e(t,t.get(n[i]),r):i.endsWith("Ids")&&n[i].forEach(n=>{e(t,t.get(n),r)})}))}(e,n,i)})}),i}"use strict";var y={};function C(e,t){let n=e&&e.navigator;if(!n.mediaDevices)return;let r=function(e){if("object"!=typeof e||e.mandatory||e.optional)return e;let t={};return Object.keys(e).forEach(n=>{if("require"===n||"advanced"===n||"mediaSource"===n)return;let r="object"==typeof e[n]?e[n]:{ideal:e[n]};void 0!==r.exact&&"number"==typeof r.exact&&(r.min=r.max=r.exact);let i=function(e,t){return e?e+t.charAt(0).toUpperCase()+t.slice(1):"deviceId"===t?"sourceId":t};if(void 0!==r.ideal){t.optional=t.optional||[];let e={};"number"==typeof r.ideal?(e[i("min",n)]=r.ideal,t.optional.push(e),(e={})[i("max",n)]=r.ideal):e[i("",n)]=r.ideal,t.optional.push(e)}void 0!==r.exact&&"number"!=typeof r.exact?(t.mandatory=t.mandatory||{},t.mandatory[i("",n)]=r.exact):["min","max"].forEach(e=>{void 0!==r[e]&&(t.mandatory=t.mandatory||{},t.mandatory[i(e,n)]=r[e])})}),e.advanced&&(t.optional=(t.optional||[]).concat(e.advanced)),t},i=function(e,i){if(t.version>=61)return i(e);if((e=JSON.parse(JSON.stringify(e)))&&"object"==typeof e.audio){let t=function(e,t,n){t in e&&!(n in e)&&(e[n]=e[t],delete e[t])};t((e=JSON.parse(JSON.stringify(e))).audio,"autoGainControl","googAutoGainControl"),t(e.audio,"noiseSuppression","googNoiseSuppression"),e.audio=r(e.audio)}if(e&&"object"==typeof e.video){let s=e.video.facingMode;s=s&&("object"==typeof s?s:{ideal:s});let o=t.version<66;if(s&&("user"===s.exact||"environment"===s.exact||"user"===s.ideal||"environment"===s.ideal)&&!(n.mediaDevices.getSupportedConstraints&&n.mediaDevices.getSupportedConstraints().facingMode&&!o)){let t;if(delete e.video.facingMode,"environment"===s.exact||"environment"===s.ideal?t=["back","rear"]:("user"===s.exact||"user"===s.ideal)&&(t=["front"]),t)return n.mediaDevices.enumerateDevices().then(n=>{let o=(n=n.filter(e=>"videoinput"===e.kind)).find(e=>t.some(t=>e.label.toLowerCase().includes(t)));return!o&&n.length&&t.includes("back")&&(o=n[n.length-1]),o&&(e.video.deviceId=s.exact?{exact:o.deviceId}:{ideal:o.deviceId}),e.video=r(e.video),f("chrome: "+JSON.stringify(e)),i(e)})}e.video=r(e.video)}return f("chrome: "+JSON.stringify(e)),i(e)},s=function(e){return t.version>=64?e:{name:({PermissionDeniedError:"NotAllowedError",PermissionDismissedError:"NotAllowedError",InvalidStateError:"NotAllowedError",DevicesNotFoundError:"NotFoundError",ConstraintNotSatisfiedError:"OverconstrainedError",TrackStartError:"NotReadableError",MediaDeviceFailedDueToShutdown:"NotAllowedError",MediaDeviceKillSwitchOn:"NotAllowedError",TabCaptureError:"AbortError",ScreenCaptureError:"AbortError",DeviceCaptureError:"AbortError"})[e.name]||e.name,message:e.message,constraint:e.constraint||e.constraintName,toString(){return this.name+(this.message&&": ")+this.message}}};if(n.getUserMedia=(function(e,t,r){i(e,e=>{n.webkitGetUserMedia(e,t,e=>{r&&r(s(e))})})}).bind(n),n.mediaDevices.getUserMedia){let e=n.mediaDevices.getUserMedia.bind(n.mediaDevices);n.mediaDevices.getUserMedia=function(t){return i(t,t=>e(t).then(e=>{if(t.audio&&!e.getAudioTracks().length||t.video&&!e.getVideoTracks().length)throw e.getTracks().forEach(e=>{e.stop()}),new DOMException("","NotFoundError");return e},e=>Promise.reject(s(e))))}}}"use strict";function v(e){e.MediaStream=e.MediaStream||e.webkitMediaStream}function b(e){if("object"!=typeof e||!e.RTCPeerConnection||"ontrack"in e.RTCPeerConnection.prototype)l(e,"track",e=>(e.transceiver||Object.defineProperty(e,"transceiver",{value:{receiver:e.receiver}}),e));else{Object.defineProperty(e.RTCPeerConnection.prototype,"ontrack",{get(){return this._ontrack},set(e){this._ontrack&&this.removeEventListener("track",this._ontrack),this.addEventListener("track",this._ontrack=e)},enumerable:!0,configurable:!0});let t=e.RTCPeerConnection.prototype.setRemoteDescription;e.RTCPeerConnection.prototype.setRemoteDescription=function(){return this._ontrackpoly||(this._ontrackpoly=t=>{t.stream.addEventListener("addtrack",n=>{let r;r=e.RTCPeerConnection.prototype.getReceivers?this.getReceivers().find(e=>e.track&&e.track.id===n.track.id):{track:n.track};let i=new Event("track");i.track=n.track,i.receiver=r,i.transceiver={receiver:r},i.streams=[t.stream],this.dispatchEvent(i)}),t.stream.getTracks().forEach(n=>{let r;r=e.RTCPeerConnection.prototype.getReceivers?this.getReceivers().find(e=>e.track&&e.track.id===n.id):{track:n};let i=new Event("track");i.track=n,i.receiver=r,i.transceiver={receiver:r},i.streams=[t.stream],this.dispatchEvent(i)})},this.addEventListener("addstream",this._ontrackpoly)),t.apply(this,arguments)}}}function T(e){if("object"==typeof e&&e.RTCPeerConnection&&!("getSenders"in e.RTCPeerConnection.prototype)&&"createDTMFSender"in e.RTCPeerConnection.prototype){let t=function(e,t){return{track:t,get dtmf(){return void 0===this._dtmf&&("audio"===t.kind?this._dtmf=e.createDTMFSender(t):this._dtmf=null),this._dtmf},_pc:e}};if(!e.RTCPeerConnection.prototype.getSenders){e.RTCPeerConnection.prototype.getSenders=function(){return this._senders=this._senders||[],this._senders.slice()};let n=e.RTCPeerConnection.prototype.addTrack;e.RTCPeerConnection.prototype.addTrack=function(e,r){let i=n.apply(this,arguments);return i||(i=t(this,e),this._senders.push(i)),i};let r=e.RTCPeerConnection.prototype.removeTrack;e.RTCPeerConnection.prototype.removeTrack=function(e){r.apply(this,arguments);let t=this._senders.indexOf(e);-1!==t&&this._senders.splice(t,1)}}let n=e.RTCPeerConnection.prototype.addStream;e.RTCPeerConnection.prototype.addStream=function(e){this._senders=this._senders||[],n.apply(this,[e]),e.getTracks().forEach(e=>{this._senders.push(t(this,e))})};let r=e.RTCPeerConnection.prototype.removeStream;e.RTCPeerConnection.prototype.removeStream=function(e){this._senders=this._senders||[],r.apply(this,[e]),e.getTracks().forEach(e=>{let t=this._senders.find(t=>t.track===e);t&&this._senders.splice(this._senders.indexOf(t),1)})}}else if("object"==typeof e&&e.RTCPeerConnection&&"getSenders"in e.RTCPeerConnection.prototype&&"createDTMFSender"in e.RTCPeerConnection.prototype&&e.RTCRtpSender&&!("dtmf"in e.RTCRtpSender.prototype)){let t=e.RTCPeerConnection.prototype.getSenders;e.RTCPeerConnection.prototype.getSenders=function(){let e=t.apply(this,[]);return e.forEach(e=>e._pc=this),e},Object.defineProperty(e.RTCRtpSender.prototype,"dtmf",{get(){return void 0===this._dtmf&&("audio"===this.track.kind?this._dtmf=this._pc.createDTMFSender(this.track):this._dtmf=null),this._dtmf}})}}function S(e){if(!("object"==typeof e&&e.RTCPeerConnection&&e.RTCRtpSender&&e.RTCRtpReceiver))return;if(!("getStats"in e.RTCRtpSender.prototype)){let t=e.RTCPeerConnection.prototype.getSenders;t&&(e.RTCPeerConnection.prototype.getSenders=function(){let e=t.apply(this,[]);return e.forEach(e=>e._pc=this),e});let n=e.RTCPeerConnection.prototype.addTrack;n&&(e.RTCPeerConnection.prototype.addTrack=function(){let e=n.apply(this,arguments);return e._pc=this,e}),e.RTCRtpSender.prototype.getStats=function(){let e=this;return this._pc.getStats().then(t=>g(t,e.track,!0))}}if(!("getStats"in e.RTCRtpReceiver.prototype)){let t=e.RTCPeerConnection.prototype.getReceivers;t&&(e.RTCPeerConnection.prototype.getReceivers=function(){let e=t.apply(this,[]);return e.forEach(e=>e._pc=this),e}),l(e,"track",e=>(e.receiver._pc=e.srcElement,e)),e.RTCRtpReceiver.prototype.getStats=function(){let e=this;return this._pc.getStats().then(t=>g(t,e.track,!1))}}if(!("getStats"in e.RTCRtpSender.prototype&&"getStats"in e.RTCRtpReceiver.prototype))return;let t=e.RTCPeerConnection.prototype.getStats;e.RTCPeerConnection.prototype.getStats=function(){if(arguments.length>0&&arguments[0]instanceof e.MediaStreamTrack){let e,t,n,r=arguments[0];return(this.getSenders().forEach(t=>{t.track===r&&(e?n=!0:e=t)}),this.getReceivers().forEach(e=>(e.track===r&&(t?n=!0:t=e),e.track===r)),n||e&&t)?Promise.reject(new DOMException("There are more than one sender or receiver for the track.","InvalidAccessError")):e?e.getStats():t?t.getStats():Promise.reject(new DOMException("There is no sender or receiver for the track.","InvalidAccessError"))}return t.apply(this,arguments)}}function k(e){e.RTCPeerConnection.prototype.getLocalStreams=function(){return this._shimmedLocalStreams=this._shimmedLocalStreams||{},Object.keys(this._shimmedLocalStreams).map(e=>this._shimmedLocalStreams[e][0])};let t=e.RTCPeerConnection.prototype.addTrack;e.RTCPeerConnection.prototype.addTrack=function(e,n){if(!n)return t.apply(this,arguments);this._shimmedLocalStreams=this._shimmedLocalStreams||{};let r=t.apply(this,arguments);return this._shimmedLocalStreams[n.id]?-1===this._shimmedLocalStreams[n.id].indexOf(r)&&this._shimmedLocalStreams[n.id].push(r):this._shimmedLocalStreams[n.id]=[n,r],r};let n=e.RTCPeerConnection.prototype.addStream;e.RTCPeerConnection.prototype.addStream=function(e){this._shimmedLocalStreams=this._shimmedLocalStreams||{},e.getTracks().forEach(e=>{if(this.getSenders().find(t=>t.track===e))throw new DOMException("Track already exists.","InvalidAccessError")});let t=this.getSenders();n.apply(this,arguments);let r=this.getSenders().filter(e=>-1===t.indexOf(e));this._shimmedLocalStreams[e.id]=[e].concat(r)};let r=e.RTCPeerConnection.prototype.removeStream;e.RTCPeerConnection.prototype.removeStream=function(e){return this._shimmedLocalStreams=this._shimmedLocalStreams||{},delete this._shimmedLocalStreams[e.id],r.apply(this,arguments)};let i=e.RTCPeerConnection.prototype.removeTrack;e.RTCPeerConnection.prototype.removeTrack=function(e){return this._shimmedLocalStreams=this._shimmedLocalStreams||{},e&&Object.keys(this._shimmedLocalStreams).forEach(t=>{let n=this._shimmedLocalStreams[t].indexOf(e);-1!==n&&this._shimmedLocalStreams[t].splice(n,1),1===this._shimmedLocalStreams[t].length&&delete this._shimmedLocalStreams[t]}),i.apply(this,arguments)}}function R(e,t){if(!e.RTCPeerConnection)return;if(e.RTCPeerConnection.prototype.addTrack&&t.version>=65)return k(e);let n=e.RTCPeerConnection.prototype.getLocalStreams;e.RTCPeerConnection.prototype.getLocalStreams=function(){let e=n.apply(this);return this._reverseStreams=this._reverseStreams||{},e.map(e=>this._reverseStreams[e.id])};let r=e.RTCPeerConnection.prototype.addStream;e.RTCPeerConnection.prototype.addStream=function(t){if(this._streams=this._streams||{},this._reverseStreams=this._reverseStreams||{},t.getTracks().forEach(e=>{if(this.getSenders().find(t=>t.track===e))throw new DOMException("Track already exists.","InvalidAccessError")}),!this._reverseStreams[t.id]){let n=new e.MediaStream(t.getTracks());this._streams[t.id]=n,this._reverseStreams[n.id]=t,t=n}r.apply(this,[t])};let i=e.RTCPeerConnection.prototype.removeStream;function s(e,t){let n=t.sdp;return Object.keys(e._reverseStreams||[]).forEach(t=>{let r=e._reverseStreams[t],i=e._streams[r.id];n=n.replace(RegExp(i.id,"g"),r.id)}),new RTCSessionDescription({type:t.type,sdp:n})}e.RTCPeerConnection.prototype.removeStream=function(e){this._streams=this._streams||{},this._reverseStreams=this._reverseStreams||{},i.apply(this,[this._streams[e.id]||e]),delete this._reverseStreams[this._streams[e.id]?this._streams[e.id].id:e.id],delete this._streams[e.id]},e.RTCPeerConnection.prototype.addTrack=function(t,n){if("closed"===this.signalingState)throw new DOMException("The RTCPeerConnection's signalingState is 'closed'.","InvalidStateError");let r=[].slice.call(arguments,1);if(1!==r.length||!r[0].getTracks().find(e=>e===t))throw new DOMException("The adapter.js addTrack polyfill only supports a single  stream which is associated with the specified track.","NotSupportedError");if(this.getSenders().find(e=>e.track===t))throw new DOMException("Track already exists.","InvalidAccessError");this._streams=this._streams||{},this._reverseStreams=this._reverseStreams||{};let i=this._streams[n.id];if(i)i.addTrack(t),Promise.resolve().then(()=>{this.dispatchEvent(new Event("negotiationneeded"))});else{let r=new e.MediaStream([t]);this._streams[n.id]=r,this._reverseStreams[r.id]=n,this.addStream(r)}return this.getSenders().find(e=>e.track===t)},["createOffer","createAnswer"].forEach(function(t){let n=e.RTCPeerConnection.prototype[t];e.RTCPeerConnection.prototype[t]=({[t](){let e=arguments,t=arguments.length&&"function"==typeof arguments[0];return t?n.apply(this,[t=>{let n=s(this,t);e[0].apply(null,[n])},t=>{e[1]&&e[1].apply(null,t)},arguments[2]]):n.apply(this,arguments).then(e=>s(this,e))}})[t]});let o=e.RTCPeerConnection.prototype.setLocalDescription;e.RTCPeerConnection.prototype.setLocalDescription=function(){var e,t;let n;return arguments.length&&arguments[0].type?(arguments[0]=(e=this,t=arguments[0],n=t.sdp,Object.keys(e._reverseStreams||[]).forEach(t=>{let r=e._reverseStreams[t],i=e._streams[r.id];n=n.replace(RegExp(r.id,"g"),i.id)}),new RTCSessionDescription({type:t.type,sdp:n})),o.apply(this,arguments)):o.apply(this,arguments)};let a=Object.getOwnPropertyDescriptor(e.RTCPeerConnection.prototype,"localDescription");Object.defineProperty(e.RTCPeerConnection.prototype,"localDescription",{get(){let e=a.get.apply(this);return""===e.type?e:s(this,e)}}),e.RTCPeerConnection.prototype.removeTrack=function(e){let t;if("closed"===this.signalingState)throw new DOMException("The RTCPeerConnection's signalingState is 'closed'.","InvalidStateError");if(!e._pc)throw new DOMException("Argument 1 of RTCPeerConnection.removeTrack does not implement interface RTCRtpSender.","TypeError");if(e._pc!==this)throw new DOMException("Sender was not created by this connection.","InvalidAccessError");this._streams=this._streams||{},Object.keys(this._streams).forEach(n=>{this._streams[n].getTracks().find(t=>e.track===t)&&(t=this._streams[n])}),t&&(1===t.getTracks().length?this.removeStream(this._reverseStreams[t.id]):t.removeTrack(e.track),this.dispatchEvent(new Event("negotiationneeded")))}}function P(e,t){!e.RTCPeerConnection&&e.webkitRTCPeerConnection&&(e.RTCPeerConnection=e.webkitRTCPeerConnection),e.RTCPeerConnection&&t.version<53&&["setLocalDescription","setRemoteDescription","addIceCandidate"].forEach(function(t){let n=e.RTCPeerConnection.prototype[t];e.RTCPeerConnection.prototype[t]=({[t](){return arguments[0]=new("addIceCandidate"===t?e.RTCIceCandidate:e.RTCSessionDescription)(arguments[0]),n.apply(this,arguments)}})[t]})}function w(e,t){l(e,"negotiationneeded",e=>{let n=e.target;if(!(t.version<72)&&(!n.getConfiguration||"plan-b"!==n.getConfiguration().sdpSemantics)||"stable"===n.signalingState)return e})}"use strict";e(y,"shimMediaStream",()=>v),e(y,"shimOnTrack",()=>b),e(y,"shimGetSendersWithDtmf",()=>T),e(y,"shimSenderReceiverGetStats",()=>S),e(y,"shimAddTrackRemoveTrackWithNative",()=>k),e(y,"shimAddTrackRemoveTrack",()=>R),e(y,"shimPeerConnection",()=>P),e(y,"fixNegotiationNeeded",()=>w),e(y,"shimGetUserMedia",()=>C);var E={};function x(e,t){let n=e&&e.navigator,r=e&&e.MediaStreamTrack;if(n.getUserMedia=function(e,t,r){m("navigator.getUserMedia","navigator.mediaDevices.getUserMedia"),n.mediaDevices.getUserMedia(e).then(t,r)},!(t.version>55&&"autoGainControl"in n.mediaDevices.getSupportedConstraints())){let e=function(e,t,n){t in e&&!(n in e)&&(e[n]=e[t],delete e[t])},t=n.mediaDevices.getUserMedia.bind(n.mediaDevices);if(n.mediaDevices.getUserMedia=function(n){return"object"==typeof n&&"object"==typeof n.audio&&(e((n=JSON.parse(JSON.stringify(n))).audio,"autoGainControl","mozAutoGainControl"),e(n.audio,"noiseSuppression","mozNoiseSuppression")),t(n)},r&&r.prototype.getSettings){let t=r.prototype.getSettings;r.prototype.getSettings=function(){let n=t.apply(this,arguments);return e(n,"mozAutoGainControl","autoGainControl"),e(n,"mozNoiseSuppression","noiseSuppression"),n}}if(r&&r.prototype.applyConstraints){let t=r.prototype.applyConstraints;r.prototype.applyConstraints=function(n){return"audio"===this.kind&&"object"==typeof n&&(e(n=JSON.parse(JSON.stringify(n)),"autoGainControl","mozAutoGainControl"),e(n,"noiseSuppression","mozNoiseSuppression")),t.apply(this,[n])}}}}"use strict";function D(e,t){e.navigator.mediaDevices&&"getDisplayMedia"in e.navigator.mediaDevices||e.navigator.mediaDevices&&(e.navigator.mediaDevices.getDisplayMedia=function(n){if(!(n&&n.video)){let e=new DOMException("getDisplayMedia without video constraints is undefined");return e.name="NotFoundError",e.code=8,Promise.reject(e)}return!0===n.video?n.video={mediaSource:t}:n.video.mediaSource=t,e.navigator.mediaDevices.getUserMedia(n)})}"use strict";function I(e){"object"==typeof e&&e.RTCTrackEvent&&"receiver"in e.RTCTrackEvent.prototype&&!("transceiver"in e.RTCTrackEvent.prototype)&&Object.defineProperty(e.RTCTrackEvent.prototype,"transceiver",{get(){return{receiver:this.receiver}}})}function M(e,t){if("object"!=typeof e||!(e.RTCPeerConnection||e.mozRTCPeerConnection))return;!e.RTCPeerConnection&&e.mozRTCPeerConnection&&(e.RTCPeerConnection=e.mozRTCPeerConnection),t.version<53&&["setLocalDescription","setRemoteDescription","addIceCandidate"].forEach(function(t){let n=e.RTCPeerConnection.prototype[t];e.RTCPeerConnection.prototype[t]=({[t](){return arguments[0]=new("addIceCandidate"===t?e.RTCIceCandidate:e.RTCSessionDescription)(arguments[0]),n.apply(this,arguments)}})[t]});let n={inboundrtp:"inbound-rtp",outboundrtp:"outbound-rtp",candidatepair:"candidate-pair",localcandidate:"local-candidate",remotecandidate:"remote-candidate"},r=e.RTCPeerConnection.prototype.getStats;e.RTCPeerConnection.prototype.getStats=function(){let[e,i,s]=arguments;return r.apply(this,[e||null]).then(e=>{if(t.version<53&&!i)try{e.forEach(e=>{e.type=n[e.type]||e.type})}catch(t){if("TypeError"!==t.name)throw t;e.forEach((t,r)=>{e.set(r,Object.assign({},t,{type:n[t.type]||t.type}))})}return e}).then(i,s)}}function O(e){if(!("object"==typeof e&&e.RTCPeerConnection&&e.RTCRtpSender)||e.RTCRtpSender&&"getStats"in e.RTCRtpSender.prototype)return;let t=e.RTCPeerConnection.prototype.getSenders;t&&(e.RTCPeerConnection.prototype.getSenders=function(){let e=t.apply(this,[]);return e.forEach(e=>e._pc=this),e});let n=e.RTCPeerConnection.prototype.addTrack;n&&(e.RTCPeerConnection.prototype.addTrack=function(){let e=n.apply(this,arguments);return e._pc=this,e}),e.RTCRtpSender.prototype.getStats=function(){return this.track?this._pc.getStats(this.track):Promise.resolve(new Map)}}function L(e){if(!("object"==typeof e&&e.RTCPeerConnection&&e.RTCRtpSender)||e.RTCRtpSender&&"getStats"in e.RTCRtpReceiver.prototype)return;let t=e.RTCPeerConnection.prototype.getReceivers;t&&(e.RTCPeerConnection.prototype.getReceivers=function(){let e=t.apply(this,[]);return e.forEach(e=>e._pc=this),e}),l(e,"track",e=>(e.receiver._pc=e.srcElement,e)),e.RTCRtpReceiver.prototype.getStats=function(){return this._pc.getStats(this.track)}}function A(e){!e.RTCPeerConnection||"removeStream"in e.RTCPeerConnection.prototype||(e.RTCPeerConnection.prototype.removeStream=function(e){m("removeStream","removeTrack"),this.getSenders().forEach(t=>{t.track&&e.getTracks().includes(t.track)&&this.removeTrack(t)})})}function j(e){e.DataChannel&&!e.RTCDataChannel&&(e.RTCDataChannel=e.DataChannel)}function B(e){if(!("object"==typeof e&&e.RTCPeerConnection))return;let t=e.RTCPeerConnection.prototype.addTransceiver;t&&(e.RTCPeerConnection.prototype.addTransceiver=function(){this.setParametersPromises=[];let e=arguments[1]&&arguments[1].sendEncodings;void 0===e&&(e=[]);let n=(e=[...e]).length>0;n&&e.forEach(e=>{if("rid"in e&&!/^[a-z0-9]{0,16}$/i.test(e.rid))throw TypeError("Invalid RID value provided.");if("scaleResolutionDownBy"in e&&!(parseFloat(e.scaleResolutionDownBy)>=1))throw RangeError("scale_resolution_down_by must be >= 1.0");if("maxFramerate"in e&&!(parseFloat(e.maxFramerate)>=0))throw RangeError("max_framerate must be >= 0.0")});let r=t.apply(this,arguments);if(n){let{sender:t}=r,n=t.getParameters();"encodings"in n&&(1!==n.encodings.length||0!==Object.keys(n.encodings[0]).length)||(n.encodings=e,t.sendEncodings=e,this.setParametersPromises.push(t.setParameters(n).then(()=>{delete t.sendEncodings}).catch(()=>{delete t.sendEncodings})))}return r})}function U(e){if(!("object"==typeof e&&e.RTCRtpSender))return;let t=e.RTCRtpSender.prototype.getParameters;t&&(e.RTCRtpSender.prototype.getParameters=function(){let e=t.apply(this,arguments);return"encodings"in e||(e.encodings=[].concat(this.sendEncodings||[{}])),e})}function F(e){if(!("object"==typeof e&&e.RTCPeerConnection))return;let t=e.RTCPeerConnection.prototype.createOffer;e.RTCPeerConnection.prototype.createOffer=function(){return this.setParametersPromises&&this.setParametersPromises.length?Promise.all(this.setParametersPromises).then(()=>t.apply(this,arguments)).finally(()=>{this.setParametersPromises=[]}):t.apply(this,arguments)}}function N(e){if(!("object"==typeof e&&e.RTCPeerConnection))return;let t=e.RTCPeerConnection.prototype.createAnswer;e.RTCPeerConnection.prototype.createAnswer=function(){return this.setParametersPromises&&this.setParametersPromises.length?Promise.all(this.setParametersPromises).then(()=>t.apply(this,arguments)).finally(()=>{this.setParametersPromises=[]}):t.apply(this,arguments)}}"use strict";e(E,"shimOnTrack",()=>I),e(E,"shimPeerConnection",()=>M),e(E,"shimSenderGetStats",()=>O),e(E,"shimReceiverGetStats",()=>L),e(E,"shimRemoveStream",()=>A),e(E,"shimRTCDataChannel",()=>j),e(E,"shimAddTransceiver",()=>B),e(E,"shimGetParameters",()=>U),e(E,"shimCreateOffer",()=>F),e(E,"shimCreateAnswer",()=>N),e(E,"shimGetUserMedia",()=>x),e(E,"shimGetDisplayMedia",()=>D);var z={};function $(e){if("object"==typeof e&&e.RTCPeerConnection){if("getLocalStreams"in e.RTCPeerConnection.prototype||(e.RTCPeerConnection.prototype.getLocalStreams=function(){return this._localStreams||(this._localStreams=[]),this._localStreams}),!("addStream"in e.RTCPeerConnection.prototype)){let t=e.RTCPeerConnection.prototype.addTrack;e.RTCPeerConnection.prototype.addStream=function(e){this._localStreams||(this._localStreams=[]),this._localStreams.includes(e)||this._localStreams.push(e),e.getAudioTracks().forEach(n=>t.call(this,n,e)),e.getVideoTracks().forEach(n=>t.call(this,n,e))},e.RTCPeerConnection.prototype.addTrack=function(e,...n){return n&&n.forEach(e=>{this._localStreams?this._localStreams.includes(e)||this._localStreams.push(e):this._localStreams=[e]}),t.apply(this,arguments)}}"removeStream"in e.RTCPeerConnection.prototype||(e.RTCPeerConnection.prototype.removeStream=function(e){this._localStreams||(this._localStreams=[]);let t=this._localStreams.indexOf(e);if(-1===t)return;this._localStreams.splice(t,1);let n=e.getTracks();this.getSenders().forEach(e=>{n.includes(e.track)&&this.removeTrack(e)})})}}function V(e){if("object"==typeof e&&e.RTCPeerConnection&&("getRemoteStreams"in e.RTCPeerConnection.prototype||(e.RTCPeerConnection.prototype.getRemoteStreams=function(){return this._remoteStreams?this._remoteStreams:[]}),!("onaddstream"in e.RTCPeerConnection.prototype))){Object.defineProperty(e.RTCPeerConnection.prototype,"onaddstream",{get(){return this._onaddstream},set(e){this._onaddstream&&(this.removeEventListener("addstream",this._onaddstream),this.removeEventListener("track",this._onaddstreampoly)),this.addEventListener("addstream",this._onaddstream=e),this.addEventListener("track",this._onaddstreampoly=e=>{e.streams.forEach(e=>{if(this._remoteStreams||(this._remoteStreams=[]),this._remoteStreams.includes(e))return;this._remoteStreams.push(e);let t=new Event("addstream");t.stream=e,this.dispatchEvent(t)})})}});let t=e.RTCPeerConnection.prototype.setRemoteDescription;e.RTCPeerConnection.prototype.setRemoteDescription=function(){let e=this;return this._onaddstreampoly||this.addEventListener("track",this._onaddstreampoly=function(t){t.streams.forEach(t=>{if(e._remoteStreams||(e._remoteStreams=[]),e._remoteStreams.indexOf(t)>=0)return;e._remoteStreams.push(t);let n=new Event("addstream");n.stream=t,e.dispatchEvent(n)})}),t.apply(e,arguments)}}}function G(e){if("object"!=typeof e||!e.RTCPeerConnection)return;let t=e.RTCPeerConnection.prototype,n=t.createOffer,r=t.createAnswer,i=t.setLocalDescription,s=t.setRemoteDescription,o=t.addIceCandidate;t.createOffer=function(e,t){let r=arguments.length>=2?arguments[2]:arguments[0],i=n.apply(this,[r]);return t?(i.then(e,t),Promise.resolve()):i},t.createAnswer=function(e,t){let n=arguments.length>=2?arguments[2]:arguments[0],i=r.apply(this,[n]);return t?(i.then(e,t),Promise.resolve()):i};let a=function(e,t,n){let r=i.apply(this,[e]);return n?(r.then(t,n),Promise.resolve()):r};t.setLocalDescription=a,t.setRemoteDescription=a=function(e,t,n){let r=s.apply(this,[e]);return n?(r.then(t,n),Promise.resolve()):r},t.addIceCandidate=function(e,t,n){let r=o.apply(this,[e]);return n?(r.then(t,n),Promise.resolve()):r}}function J(e){let t=e&&e.navigator;if(t.mediaDevices&&t.mediaDevices.getUserMedia){let e=t.mediaDevices,n=e.getUserMedia.bind(e);t.mediaDevices.getUserMedia=e=>n(W(e))}!t.getUserMedia&&t.mediaDevices&&t.mediaDevices.getUserMedia&&(t.getUserMedia=(function(e,n,r){t.mediaDevices.getUserMedia(e).then(n,r)}).bind(t))}function W(e){return e&&void 0!==e.video?Object.assign({},e,{video:function e(t){return _(t)?Object.keys(t).reduce(function(n,r){let i=_(t[r]),s=i?e(t[r]):t[r],o=i&&!Object.keys(s).length;return void 0===s||o?n:Object.assign(n,{[r]:s})},{}):t}(e.video)}):e}function Y(e){if(!e.RTCPeerConnection)return;let t=e.RTCPeerConnection;e.RTCPeerConnection=function(e,n){if(e&&e.iceServers){let t=[];for(let n=0;n<e.iceServers.length;n++){let r=e.iceServers[n];void 0===r.urls&&r.url?(m("RTCIceServer.url","RTCIceServer.urls"),(r=JSON.parse(JSON.stringify(r))).urls=r.url,delete r.url,t.push(r)):t.push(e.iceServers[n])}e.iceServers=t}return new t(e,n)},e.RTCPeerConnection.prototype=t.prototype,"generateCertificate"in t&&Object.defineProperty(e.RTCPeerConnection,"generateCertificate",{get:()=>t.generateCertificate})}function H(e){"object"==typeof e&&e.RTCTrackEvent&&"receiver"in e.RTCTrackEvent.prototype&&!("transceiver"in e.RTCTrackEvent.prototype)&&Object.defineProperty(e.RTCTrackEvent.prototype,"transceiver",{get(){return{receiver:this.receiver}}})}function K(e){let t=e.RTCPeerConnection.prototype.createOffer;e.RTCPeerConnection.prototype.createOffer=function(e){if(e){void 0!==e.offerToReceiveAudio&&(e.offerToReceiveAudio=!!e.offerToReceiveAudio);let t=this.getTransceivers().find(e=>"audio"===e.receiver.track.kind);!1===e.offerToReceiveAudio&&t?"sendrecv"===t.direction?t.setDirection?t.setDirection("sendonly"):t.direction="sendonly":"recvonly"===t.direction&&(t.setDirection?t.setDirection("inactive"):t.direction="inactive"):!0!==e.offerToReceiveAudio||t||this.addTransceiver("audio",{direction:"recvonly"}),void 0!==e.offerToReceiveVideo&&(e.offerToReceiveVideo=!!e.offerToReceiveVideo);let n=this.getTransceivers().find(e=>"video"===e.receiver.track.kind);!1===e.offerToReceiveVideo&&n?"sendrecv"===n.direction?n.setDirection?n.setDirection("sendonly"):n.direction="sendonly":"recvonly"===n.direction&&(n.setDirection?n.setDirection("inactive"):n.direction="inactive"):!0!==e.offerToReceiveVideo||n||this.addTransceiver("video",{direction:"recvonly"})}return t.apply(this,arguments)}}function X(e){"object"!=typeof e||e.AudioContext||(e.AudioContext=e.webkitAudioContext)}e(z,"shimLocalStreamsAPI",()=>$),e(z,"shimRemoteStreamsAPI",()=>V),e(z,"shimCallbacksAPI",()=>G),e(z,"shimGetUserMedia",()=>J),e(z,"shimConstraints",()=>W),e(z,"shimRTCIceServerUrls",()=>Y),e(z,"shimTrackEventTransceiver",()=>H),e(z,"shimCreateOfferLegacy",()=>K),e(z,"shimAudioContext",()=>X);var Q={};"use strict";e(Q,"shimRTCIceCandidate",()=>ee),e(Q,"shimRTCIceCandidateRelayProtocol",()=>et),e(Q,"shimMaxMessageSize",()=>en),e(Q,"shimSendThrowTypeError",()=>er),e(Q,"shimConnectionState",()=>ei),e(Q,"removeExtmapAllowMixed",()=>es),e(Q,"shimAddIceCandidateNullOrEmpty",()=>eo),e(Q,"shimParameterlessSetLocalDescription",()=>ea);var q={};"use strict";let Z={};function ee(e){if(!e.RTCIceCandidate||e.RTCIceCandidate&&"foundation"in e.RTCIceCandidate.prototype)return;let n=e.RTCIceCandidate;e.RTCIceCandidate=function(e){if("object"==typeof e&&e.candidate&&0===e.candidate.indexOf("a=")&&((e=JSON.parse(JSON.stringify(e))).candidate=e.candidate.substring(2)),e.candidate&&e.candidate.length){let r=new n(e),i=t(q).parseCandidate(e.candidate);for(let e in i)e in r||Object.defineProperty(r,e,{value:i[e]});return r.toJSON=function(){return{candidate:r.candidate,sdpMid:r.sdpMid,sdpMLineIndex:r.sdpMLineIndex,usernameFragment:r.usernameFragment}},r}return new n(e)},e.RTCIceCandidate.prototype=n.prototype,l(e,"icecandidate",t=>(t.candidate&&Object.defineProperty(t,"candidate",{value:new e.RTCIceCandidate(t.candidate),writable:"false"}),t))}function et(e){!e.RTCIceCandidate||e.RTCIceCandidate&&"relayProtocol"in e.RTCIceCandidate.prototype||l(e,"icecandidate",e=>{if(e.candidate){let n=t(q).parseCandidate(e.candidate.candidate);"relay"===n.type&&(e.candidate.relayProtocol=({0:"tls",1:"tcp",2:"udp"})[n.priority>>24])}return e})}function en(e,n){if(!e.RTCPeerConnection)return;"sctp"in e.RTCPeerConnection.prototype||Object.defineProperty(e.RTCPeerConnection.prototype,"sctp",{get(){return void 0===this._sctp?null:this._sctp}});let r=function(e){if(!e||!e.sdp)return!1;let n=t(q).splitSections(e.sdp);return n.shift(),n.some(e=>{let n=t(q).parseMLine(e);return n&&"application"===n.kind&&-1!==n.protocol.indexOf("SCTP")})},i=function(e){let t=e.sdp.match(/mozilla...THIS_IS_SDPARTA-(\d+)/);if(null===t||t.length<2)return -1;let n=parseInt(t[1],10);return n!=n?-1:n},s=function(e){let t=65536;return"firefox"===n.browser&&(t=n.version<57?-1===e?16384:0x7ffffff5:n.version<60?57===n.version?65535:65536:0x7ffffff5),t},o=function(e,r){let i=65536;"firefox"===n.browser&&57===n.version&&(i=65535);let s=t(q).matchPrefix(e.sdp,"a=max-message-size:");return s.length>0?i=parseInt(s[0].substring(19),10):"firefox"===n.browser&&-1!==r&&(i=0x7ffffff5),i},a=e.RTCPeerConnection.prototype.setRemoteDescription;e.RTCPeerConnection.prototype.setRemoteDescription=function(){if(this._sctp=null,"chrome"===n.browser&&n.version>=76){let{sdpSemantics:e}=this.getConfiguration();"plan-b"===e&&Object.defineProperty(this,"sctp",{get(){return void 0===this._sctp?null:this._sctp},enumerable:!0,configurable:!0})}if(r(arguments[0])){let e,t=i(arguments[0]),n=s(t),r=o(arguments[0],t);e=0===n&&0===r?Number.POSITIVE_INFINITY:0===n||0===r?Math.max(n,r):Math.min(n,r);let a={};Object.defineProperty(a,"maxMessageSize",{get:()=>e}),this._sctp=a}return a.apply(this,arguments)}}function er(e){if(!(e.RTCPeerConnection&&"createDataChannel"in e.RTCPeerConnection.prototype))return;function t(e,t){let n=e.send;e.send=function(){let r=arguments[0],i=r.length||r.size||r.byteLength;if("open"===e.readyState&&t.sctp&&i>t.sctp.maxMessageSize)throw TypeError("Message too large (can send a maximum of "+t.sctp.maxMessageSize+" bytes)");return n.apply(e,arguments)}}let n=e.RTCPeerConnection.prototype.createDataChannel;e.RTCPeerConnection.prototype.createDataChannel=function(){let e=n.apply(this,arguments);return t(e,this),e},l(e,"datachannel",e=>(t(e.channel,e.target),e))}function ei(e){if(!e.RTCPeerConnection||"connectionState"in e.RTCPeerConnection.prototype)return;let t=e.RTCPeerConnection.prototype;Object.defineProperty(t,"connectionState",{get(){return({completed:"connected",checking:"connecting"})[this.iceConnectionState]||this.iceConnectionState},enumerable:!0,configurable:!0}),Object.defineProperty(t,"onconnectionstatechange",{get(){return this._onconnectionstatechange||null},set(e){this._onconnectionstatechange&&(this.removeEventListener("connectionstatechange",this._onconnectionstatechange),delete this._onconnectionstatechange),e&&this.addEventListener("connectionstatechange",this._onconnectionstatechange=e)},enumerable:!0,configurable:!0}),["setLocalDescription","setRemoteDescription"].forEach(e=>{let n=t[e];t[e]=function(){return this._connectionstatechangepoly||(this._connectionstatechangepoly=e=>{let t=e.target;if(t._lastConnectionState!==t.connectionState){t._lastConnectionState=t.connectionState;let n=new Event("connectionstatechange",e);t.dispatchEvent(n)}return e},this.addEventListener("iceconnectionstatechange",this._connectionstatechangepoly)),n.apply(this,arguments)}})}function es(e,t){if(!e.RTCPeerConnection||"chrome"===t.browser&&t.version>=71||"safari"===t.browser&&t.version>=605)return;let n=e.RTCPeerConnection.prototype.setRemoteDescription;e.RTCPeerConnection.prototype.setRemoteDescription=function(t){if(t&&t.sdp&&-1!==t.sdp.indexOf("\na=extmap-allow-mixed")){let n=t.sdp.split("\n").filter(e=>"a=extmap-allow-mixed"!==e.trim()).join("\n");e.RTCSessionDescription&&t instanceof e.RTCSessionDescription?arguments[0]=new e.RTCSessionDescription({type:t.type,sdp:n}):t.sdp=n}return n.apply(this,arguments)}}function eo(e,t){if(!(e.RTCPeerConnection&&e.RTCPeerConnection.prototype))return;let n=e.RTCPeerConnection.prototype.addIceCandidate;n&&0!==n.length&&(e.RTCPeerConnection.prototype.addIceCandidate=function(){return arguments[0]?("chrome"===t.browser&&t.version<78||"firefox"===t.browser&&t.version<68||"safari"===t.browser)&&arguments[0]&&""===arguments[0].candidate?Promise.resolve():n.apply(this,arguments):(arguments[1]&&arguments[1].apply(null),Promise.resolve())})}function ea(e,t){if(!(e.RTCPeerConnection&&e.RTCPeerConnection.prototype))return;let n=e.RTCPeerConnection.prototype.setLocalDescription;n&&0!==n.length&&(e.RTCPeerConnection.prototype.setLocalDescription=function(){let e=arguments[0]||{};if("object"!=typeof e||e.type&&e.sdp)return n.apply(this,arguments);if(!(e={type:e.type,sdp:e.sdp}).type)switch(this.signalingState){case"stable":case"have-local-offer":case"have-remote-pranswer":e.type="offer";break;default:e.type="answer"}return e.sdp||"offer"!==e.type&&"answer"!==e.type?n.apply(this,[e]):("offer"===e.type?this.createOffer:this.createAnswer).apply(this).then(e=>n.apply(this,[e]))})}"use strict";Z.generateIdentifier=function(){return Math.random().toString(36).substring(2,12)},Z.localCName=Z.generateIdentifier(),Z.splitLines=function(e){return e.trim().split("\n").map(e=>e.trim())},Z.splitSections=function(e){return e.split("\nm=").map((e,t)=>(t>0?"m="+e:e).trim()+"\r\n")},Z.getDescription=function(e){let t=Z.splitSections(e);return t&&t[0]},Z.getMediaSections=function(e){let t=Z.splitSections(e);return t.shift(),t},Z.matchPrefix=function(e,t){return Z.splitLines(e).filter(e=>0===e.indexOf(t))},Z.parseCandidate=function(e){let t,n={foundation:(t=0===e.indexOf("a=candidate:")?e.substring(12).split(" "):e.substring(10).split(" "))[0],component:{1:"rtp",2:"rtcp"}[t[1]]||t[1],protocol:t[2].toLowerCase(),priority:parseInt(t[3],10),ip:t[4],address:t[4],port:parseInt(t[5],10),type:t[7]};for(let e=8;e<t.length;e+=2)switch(t[e]){case"raddr":n.relatedAddress=t[e+1];break;case"rport":n.relatedPort=parseInt(t[e+1],10);break;case"tcptype":n.tcpType=t[e+1];break;case"ufrag":n.ufrag=t[e+1],n.usernameFragment=t[e+1];break;default:void 0===n[t[e]]&&(n[t[e]]=t[e+1])}return n},Z.writeCandidate=function(e){let t=[];t.push(e.foundation);let n=e.component;"rtp"===n?t.push(1):"rtcp"===n?t.push(2):t.push(n),t.push(e.protocol.toUpperCase()),t.push(e.priority),t.push(e.address||e.ip),t.push(e.port);let r=e.type;return t.push("typ"),t.push(r),"host"!==r&&e.relatedAddress&&e.relatedPort&&(t.push("raddr"),t.push(e.relatedAddress),t.push("rport"),t.push(e.relatedPort)),e.tcpType&&"tcp"===e.protocol.toLowerCase()&&(t.push("tcptype"),t.push(e.tcpType)),(e.usernameFragment||e.ufrag)&&(t.push("ufrag"),t.push(e.usernameFragment||e.ufrag)),"candidate:"+t.join(" ")},Z.parseIceOptions=function(e){return e.substring(14).split(" ")},Z.parseRtpMap=function(e){let t=e.substring(9).split(" "),n={payloadType:parseInt(t.shift(),10)};return n.name=(t=t[0].split("/"))[0],n.clockRate=parseInt(t[1],10),n.channels=3===t.length?parseInt(t[2],10):1,n.numChannels=n.channels,n},Z.writeRtpMap=function(e){let t=e.payloadType;void 0!==e.preferredPayloadType&&(t=e.preferredPayloadType);let n=e.channels||e.numChannels||1;return"a=rtpmap:"+t+" "+e.name+"/"+e.clockRate+(1!==n?"/"+n:"")+"\r\n"},Z.parseExtmap=function(e){let t=e.substring(9).split(" ");return{id:parseInt(t[0],10),direction:t[0].indexOf("/")>0?t[0].split("/")[1]:"sendrecv",uri:t[1],attributes:t.slice(2).join(" ")}},Z.writeExtmap=function(e){return"a=extmap:"+(e.id||e.preferredId)+(e.direction&&"sendrecv"!==e.direction?"/"+e.direction:"")+" "+e.uri+(e.attributes?" "+e.attributes:"")+"\r\n"},Z.parseFmtp=function(e){let t,n={},r=e.substring(e.indexOf(" ")+1).split(";");for(let e=0;e<r.length;e++)n[(t=r[e].trim().split("="))[0].trim()]=t[1];return n},Z.writeFmtp=function(e){let t="",n=e.payloadType;if(void 0!==e.preferredPayloadType&&(n=e.preferredPayloadType),e.parameters&&Object.keys(e.parameters).length){let r=[];Object.keys(e.parameters).forEach(t=>{void 0!==e.parameters[t]?r.push(t+"="+e.parameters[t]):r.push(t)}),t+="a=fmtp:"+n+" "+r.join(";")+"\r\n"}return t},Z.parseRtcpFb=function(e){let t=e.substring(e.indexOf(" ")+1).split(" ");return{type:t.shift(),parameter:t.join(" ")}},Z.writeRtcpFb=function(e){let t="",n=e.payloadType;return void 0!==e.preferredPayloadType&&(n=e.preferredPayloadType),e.rtcpFeedback&&e.rtcpFeedback.length&&e.rtcpFeedback.forEach(e=>{t+="a=rtcp-fb:"+n+" "+e.type+(e.parameter&&e.parameter.length?" "+e.parameter:"")+"\r\n"}),t},Z.parseSsrcMedia=function(e){let t=e.indexOf(" "),n={ssrc:parseInt(e.substring(7,t),10)},r=e.indexOf(":",t);return r>-1?(n.attribute=e.substring(t+1,r),n.value=e.substring(r+1)):n.attribute=e.substring(t+1),n},Z.parseSsrcGroup=function(e){let t=e.substring(13).split(" ");return{semantics:t.shift(),ssrcs:t.map(e=>parseInt(e,10))}},Z.getMid=function(e){let t=Z.matchPrefix(e,"a=mid:")[0];if(t)return t.substring(6)},Z.parseFingerprint=function(e){let t=e.substring(14).split(" ");return{algorithm:t[0].toLowerCase(),value:t[1].toUpperCase()}},Z.getDtlsParameters=function(e,t){return{role:"auto",fingerprints:Z.matchPrefix(e+t,"a=fingerprint:").map(Z.parseFingerprint)}},Z.writeDtlsParameters=function(e,t){let n="a=setup:"+t+"\r\n";return e.fingerprints.forEach(e=>{n+="a=fingerprint:"+e.algorithm+" "+e.value+"\r\n"}),n},Z.parseCryptoLine=function(e){let t=e.substring(9).split(" ");return{tag:parseInt(t[0],10),cryptoSuite:t[1],keyParams:t[2],sessionParams:t.slice(3)}},Z.writeCryptoLine=function(e){return"a=crypto:"+e.tag+" "+e.cryptoSuite+" "+("object"==typeof e.keyParams?Z.writeCryptoKeyParams(e.keyParams):e.keyParams)+(e.sessionParams?" "+e.sessionParams.join(" "):"")+"\r\n"},Z.parseCryptoKeyParams=function(e){if(0!==e.indexOf("inline:"))return null;let t=e.substring(7).split("|");return{keyMethod:"inline",keySalt:t[0],lifeTime:t[1],mkiValue:t[2]?t[2].split(":")[0]:void 0,mkiLength:t[2]?t[2].split(":")[1]:void 0}},Z.writeCryptoKeyParams=function(e){return e.keyMethod+":"+e.keySalt+(e.lifeTime?"|"+e.lifeTime:"")+(e.mkiValue&&e.mkiLength?"|"+e.mkiValue+":"+e.mkiLength:"")},Z.getCryptoParameters=function(e,t){return Z.matchPrefix(e+t,"a=crypto:").map(Z.parseCryptoLine)},Z.getIceParameters=function(e,t){let n=Z.matchPrefix(e+t,"a=ice-ufrag:")[0],r=Z.matchPrefix(e+t,"a=ice-pwd:")[0];return n&&r?{usernameFragment:n.substring(12),password:r.substring(10)}:null},Z.writeIceParameters=function(e){let t="a=ice-ufrag:"+e.usernameFragment+"\r\na=ice-pwd:"+e.password+"\r\n";return e.iceLite&&(t+="a=ice-lite\r\n"),t},Z.parseRtpParameters=function(e){let t={codecs:[],headerExtensions:[],fecMechanisms:[],rtcp:[]},n=Z.splitLines(e)[0].split(" ");t.profile=n[2];for(let r=3;r<n.length;r++){let i=n[r],s=Z.matchPrefix(e,"a=rtpmap:"+i+" ")[0];if(s){let n=Z.parseRtpMap(s),r=Z.matchPrefix(e,"a=fmtp:"+i+" ");switch(n.parameters=r.length?Z.parseFmtp(r[0]):{},n.rtcpFeedback=Z.matchPrefix(e,"a=rtcp-fb:"+i+" ").map(Z.parseRtcpFb),t.codecs.push(n),n.name.toUpperCase()){case"RED":case"ULPFEC":t.fecMechanisms.push(n.name.toUpperCase())}}}Z.matchPrefix(e,"a=extmap:").forEach(e=>{t.headerExtensions.push(Z.parseExtmap(e))});let r=Z.matchPrefix(e,"a=rtcp-fb:* ").map(Z.parseRtcpFb);return t.codecs.forEach(e=>{r.forEach(t=>{e.rtcpFeedback.find(e=>e.type===t.type&&e.parameter===t.parameter)||e.rtcpFeedback.push(t)})}),t},Z.writeRtpDescription=function(e,t){let n="";n+="m="+e+" ",n+=t.codecs.length>0?"9":"0",n+=" "+(t.profile||"UDP/TLS/RTP/SAVPF")+" ",n+=t.codecs.map(e=>void 0!==e.preferredPayloadType?e.preferredPayloadType:e.payloadType).join(" ")+"\r\n",n+="c=IN IP4 0.0.0.0\r\n",n+="a=rtcp:9 IN IP4 0.0.0.0\r\n",t.codecs.forEach(e=>{n+=Z.writeRtpMap(e),n+=Z.writeFmtp(e),n+=Z.writeRtcpFb(e)});let r=0;return t.codecs.forEach(e=>{e.maxptime>r&&(r=e.maxptime)}),r>0&&(n+="a=maxptime:"+r+"\r\n"),t.headerExtensions&&t.headerExtensions.forEach(e=>{n+=Z.writeExtmap(e)}),n},Z.parseRtpEncodingParameters=function(e){let t,n=[],r=Z.parseRtpParameters(e),i=-1!==r.fecMechanisms.indexOf("RED"),s=-1!==r.fecMechanisms.indexOf("ULPFEC"),o=Z.matchPrefix(e,"a=ssrc:").map(e=>Z.parseSsrcMedia(e)).filter(e=>"cname"===e.attribute),a=o.length>0&&o[0].ssrc,c=Z.matchPrefix(e,"a=ssrc-group:FID").map(e=>e.substring(17).split(" ").map(e=>parseInt(e,10)));c.length>0&&c[0].length>1&&c[0][0]===a&&(t=c[0][1]),r.codecs.forEach(e=>{if("RTX"===e.name.toUpperCase()&&e.parameters.apt){let r={ssrc:a,codecPayloadType:parseInt(e.parameters.apt,10)};a&&t&&(r.rtx={ssrc:t}),n.push(r),i&&((r=JSON.parse(JSON.stringify(r))).fec={ssrc:a,mechanism:s?"red+ulpfec":"red"},n.push(r))}}),0===n.length&&a&&n.push({ssrc:a});let p=Z.matchPrefix(e,"b=");return p.length&&(p=0===p[0].indexOf("b=TIAS:")?parseInt(p[0].substring(7),10):0===p[0].indexOf("b=AS:")?950*parseInt(p[0].substring(5),10)-16e3:void 0,n.forEach(e=>{e.maxBitrate=p})),n},Z.parseRtcpParameters=function(e){let t={},n=Z.matchPrefix(e,"a=ssrc:").map(e=>Z.parseSsrcMedia(e)).filter(e=>"cname"===e.attribute)[0];n&&(t.cname=n.value,t.ssrc=n.ssrc);let r=Z.matchPrefix(e,"a=rtcp-rsize");return t.reducedSize=r.length>0,t.compound=0===r.length,t.mux=Z.matchPrefix(e,"a=rtcp-mux").length>0,t},Z.writeRtcpParameters=function(e){let t="";return e.reducedSize&&(t+="a=rtcp-rsize\r\n"),e.mux&&(t+="a=rtcp-mux\r\n"),void 0!==e.ssrc&&e.cname&&(t+="a=ssrc:"+e.ssrc+" cname:"+e.cname+"\r\n"),t},Z.parseMsid=function(e){let t,n=Z.matchPrefix(e,"a=msid:");if(1===n.length)return{stream:(t=n[0].substring(7).split(" "))[0],track:t[1]};let r=Z.matchPrefix(e,"a=ssrc:").map(e=>Z.parseSsrcMedia(e)).filter(e=>"msid"===e.attribute);if(r.length>0)return{stream:(t=r[0].value.split(" "))[0],track:t[1]}},Z.parseSctpDescription=function(e){let t,n=Z.parseMLine(e),r=Z.matchPrefix(e,"a=max-message-size:");r.length>0&&(t=parseInt(r[0].substring(19),10)),isNaN(t)&&(t=65536);let i=Z.matchPrefix(e,"a=sctp-port:");if(i.length>0)return{port:parseInt(i[0].substring(12),10),protocol:n.fmt,maxMessageSize:t};let s=Z.matchPrefix(e,"a=sctpmap:");if(s.length>0){let e=s[0].substring(10).split(" ");return{port:parseInt(e[0],10),protocol:e[1],maxMessageSize:t}}},Z.writeSctpDescription=function(e,t){let n=[];return n="DTLS/SCTP"!==e.protocol?["m="+e.kind+" 9 "+e.protocol+" "+t.protocol+"\r\n","c=IN IP4 0.0.0.0\r\n","a=sctp-port:"+t.port+"\r\n"]:["m="+e.kind+" 9 "+e.protocol+" "+t.port+"\r\n","c=IN IP4 0.0.0.0\r\n","a=sctpmap:"+t.port+" "+t.protocol+" 65535\r\n"],void 0!==t.maxMessageSize&&n.push("a=max-message-size:"+t.maxMessageSize+"\r\n"),n.join("")},Z.generateSessionId=function(){return Math.random().toString().substr(2,22)},Z.writeSessionBoilerplate=function(e,t,n){return"v=0\r\no="+(n||"thisisadapterortc")+" "+(e||Z.generateSessionId())+" "+(void 0!==t?t:2)+" IN IP4 127.0.0.1\r\ns=-\r\nt=0 0\r\n"},Z.getDirection=function(e,t){let n=Z.splitLines(e);for(let e=0;e<n.length;e++)switch(n[e]){case"a=sendrecv":case"a=sendonly":case"a=recvonly":case"a=inactive":return n[e].substring(2)}return t?Z.getDirection(t):"sendrecv"},Z.getKind=function(e){return Z.splitLines(e)[0].split(" ")[0].substring(2)},Z.isRejected=function(e){return"0"===e.split(" ",2)[1]},Z.parseMLine=function(e){let t=Z.splitLines(e)[0].substring(2).split(" ");return{kind:t[0],port:parseInt(t[1],10),protocol:t[2],fmt:t.slice(3).join(" ")}},Z.parseOLine=function(e){let t=Z.matchPrefix(e,"o=")[0].substring(2).split(" ");return{username:t[0],sessionId:t[1],sessionVersion:parseInt(t[2],10),netType:t[3],addressType:t[4],address:t[5]}},Z.isValidSDP=function(e){if("string"!=typeof e||0===e.length)return!1;let t=Z.splitLines(e);for(let e=0;e<t.length;e++)if(t[e].length<2||"="!==t[e].charAt(1))return!1;return!0},q=Z;let ec=function({window:e}={},t={shimChrome:!0,shimFirefox:!0,shimSafari:!0}){let n=function(e){let t={browser:null,version:null};if(void 0===e||!e.navigator||!e.navigator.userAgent)return t.browser="Not a browser.",t;let{navigator:n}=e;if(n.userAgentData&&n.userAgentData.brands){let e=n.userAgentData.brands.find(e=>"Chromium"===e.brand);if(e)return{browser:"chrome",version:parseInt(e.version,10)}}return n.mozGetUserMedia?(t.browser="firefox",t.version=d(n.userAgent,/Firefox\/(\d+)\./,1)):n.webkitGetUserMedia||!1===e.isSecureContext&&e.webkitRTCPeerConnection?(t.browser="chrome",t.version=d(n.userAgent,/Chrom(e|ium)\/(\d+)\./,2)):e.RTCPeerConnection&&n.userAgent.match(/AppleWebKit\/(\d+)\./)?(t.browser="safari",t.version=d(n.userAgent,/AppleWebKit\/(\d+)\./,1),t.supportsUnifiedPlan=e.RTCRtpTransceiver&&"currentDirection"in e.RTCRtpTransceiver.prototype):t.browser="Not a supported browser.",t}(e),r={browserDetails:n,commonShim:Q,extractVersion:d,disableLog:h,disableWarnings:u,sdp:q};switch(n.browser){case"chrome":if(!y||!y.shimPeerConnection||!t.shimChrome){f("Chrome shim is not included in this adapter release.");break}if(null===n.version){f("Chrome shim can not determine version, not shimming.");break}f("adapter.js shimming chrome."),r.browserShim=y,eo(e,n),ea(e,n),y.shimGetUserMedia(e,n),y.shimMediaStream(e,n),y.shimPeerConnection(e,n),y.shimOnTrack(e,n),y.shimAddTrackRemoveTrack(e,n),y.shimGetSendersWithDtmf(e,n),y.shimSenderReceiverGetStats(e,n),y.fixNegotiationNeeded(e,n),ee(e,n),et(e,n),ei(e,n),en(e,n),er(e,n),es(e,n);break;case"firefox":if(!E||!E.shimPeerConnection||!t.shimFirefox){f("Firefox shim is not included in this adapter release.");break}f("adapter.js shimming firefox."),r.browserShim=E,eo(e,n),ea(e,n),E.shimGetUserMedia(e,n),E.shimPeerConnection(e,n),E.shimOnTrack(e,n),E.shimRemoveStream(e,n),E.shimSenderGetStats(e,n),E.shimReceiverGetStats(e,n),E.shimRTCDataChannel(e,n),E.shimAddTransceiver(e,n),E.shimGetParameters(e,n),E.shimCreateOffer(e,n),E.shimCreateAnswer(e,n),ee(e,n),ei(e,n),en(e,n),er(e,n);break;case"safari":if(!z||!t.shimSafari){f("Safari shim is not included in this adapter release.");break}f("adapter.js shimming safari."),r.browserShim=z,eo(e,n),ea(e,n),z.shimRTCIceServerUrls(e,n),z.shimCreateOfferLegacy(e,n),z.shimCallbacksAPI(e,n),z.shimLocalStreamsAPI(e,n),z.shimRemoteStreamsAPI(e,n),z.shimTrackEventTransceiver(e,n),z.shimGetUserMedia(e,n),z.shimAudioContext(e,n),ee(e,n),et(e,n),en(e,n),er(e,n),es(e,n);break;default:f("Unsupported browser!")}return r}({window:"undefined"==typeof window?void 0:window}),ep=ec.default||ec,ed=new class{isWebRTCSupported(){return"undefined"!=typeof RTCPeerConnection}isBrowserSupported(){let e=this.getBrowser(),t=this.getVersion();return!!this.supportedBrowsers.includes(e)&&("chrome"===e?t>=this.minChromeVersion:"firefox"===e?t>=this.minFirefoxVersion:"safari"===e&&!this.isIOS&&t>=this.minSafariVersion)}getBrowser(){return ep.browserDetails.browser}getVersion(){return ep.browserDetails.version||0}isUnifiedPlanSupported(){let e,t=this.getBrowser(),n=ep.browserDetails.version||0;if("chrome"===t&&n<this.minChromeVersion)return!1;if("firefox"===t&&n>=this.minFirefoxVersion)return!0;if(!window.RTCRtpTransceiver||!("currentDirection"in RTCRtpTransceiver.prototype))return!1;let r=!1;try{(e=new RTCPeerConnection).addTransceiver("audio"),r=!0}catch(e){}finally{e&&e.close()}return r}toString(){return`Supports:
    browser:${this.getBrowser()}
    version:${this.getVersion()}
    isIOS:${this.isIOS}
    isWebRTCSupported:${this.isWebRTCSupported()}
    isBrowserSupported:${this.isBrowserSupported()}
    isUnifiedPlanSupported:${this.isUnifiedPlanSupported()}`}constructor(){this.isIOS="undefined"!=typeof navigator&&["iPad","iPhone","iPod"].includes(navigator.platform),this.supportedBrowsers=["firefox","chrome","safari"],this.minFirefoxVersion=59,this.minChromeVersion=72,this.minSafariVersion=605}},el=e=>!e||/^[A-Za-z0-9]+(?:[ _-][A-Za-z0-9]+)*$/.test(e),eh=()=>Math.random().toString(36).slice(2),eu={iceServers:[{urls:"stun:stun.l.google.com:19302"},{urls:["turn:eu-0.turn.peerjs.com:3478","turn:us-0.turn.peerjs.com:3478"],username:"peerjs",credential:"peerjsp"}],sdpSemantics:"unified-plan"},ef=new class extends n{noop(){}blobToArrayBuffer(e,t){let n=new FileReader;return n.onload=function(e){e.target&&t(e.target.result)},n.readAsArrayBuffer(e),n}binaryStringToArrayBuffer(e){let t=new Uint8Array(e.length);for(let n=0;n<e.length;n++)t[n]=255&e.charCodeAt(n);return t.buffer}isSecure(){return"https:"===location.protocol}constructor(...e){super(...e),this.CLOUD_HOST="0.peerjs.com",this.CLOUD_PORT=443,this.chunkedBrowsers={Chrome:1,chrome:1},this.defaultConfig=eu,this.browser=ed.getBrowser(),this.browserVersion=ed.getVersion(),this.pack=s,this.unpack=i,this.supports=function(){let e,t={browser:ed.isBrowserSupported(),webRTC:ed.isWebRTCSupported(),audioVideo:!1,data:!1,binaryBlob:!1,reliable:!1};if(!t.webRTC)return t;try{let n;e=new RTCPeerConnection(eu),t.audioVideo=!0;try{n=e.createDataChannel("_PEERJSTEST",{ordered:!0}),t.data=!0,t.reliable=!!n.ordered;try{n.binaryType="blob",t.binaryBlob=!ed.isIOS}catch(e){}}catch(e){}finally{n&&n.close()}}catch(e){}finally{e&&e.close()}return t}(),this.validateId=el,this.randomToken=eh}};"use strict";var em=new class{get logLevel(){return this._logLevel}set logLevel(e){this._logLevel=e}log(...e){this._logLevel>=3&&this._print(3,...e)}warn(...e){this._logLevel>=2&&this._print(2,...e)}error(...e){this._logLevel>=1&&this._print(1,...e)}setLogFunction(e){this._print=e}_print(e,...t){let n=["PeerJS: ",...t];for(let e in n)n[e]instanceof Error&&(n[e]="("+n[e].name+") "+n[e].message);e>=3?console.log(...n):e>=2?console.warn("WARNING",...n):e>=1&&console.error("ERROR",...n)}constructor(){this._logLevel=0}},e_={},eg=Object.prototype.hasOwnProperty,ey="~";function eC(){}function ev(e,t,n){this.fn=e,this.context=t,this.once=n||!1}function eb(e,t,n,r,i){if("function"!=typeof n)throw TypeError("The listener must be a function");var s=new ev(n,r||e,i),o=ey?ey+t:t;return e._events[o]?e._events[o].fn?e._events[o]=[e._events[o],s]:e._events[o].push(s):(e._events[o]=s,e._eventsCount++),e}function eT(e,t){0==--e._eventsCount?e._events=new eC:delete e._events[t]}function eS(){this._events=new eC,this._eventsCount=0}Object.create&&(eC.prototype=Object.create(null),new eC().__proto__||(ey=!1)),eS.prototype.eventNames=function(){var e,t,n=[];if(0===this._eventsCount)return n;for(t in e=this._events)eg.call(e,t)&&n.push(ey?t.slice(1):t);return Object.getOwnPropertySymbols?n.concat(Object.getOwnPropertySymbols(e)):n},eS.prototype.listeners=function(e){var t=ey?ey+e:e,n=this._events[t];if(!n)return[];if(n.fn)return[n.fn];for(var r=0,i=n.length,s=Array(i);r<i;r++)s[r]=n[r].fn;return s},eS.prototype.listenerCount=function(e){var t=ey?ey+e:e,n=this._events[t];return n?n.fn?1:n.length:0},eS.prototype.emit=function(e,t,n,r,i,s){var o=ey?ey+e:e;if(!this._events[o])return!1;var a,c,p=this._events[o],d=arguments.length;if(p.fn){switch(p.once&&this.removeListener(e,p.fn,void 0,!0),d){case 1:return p.fn.call(p.context),!0;case 2:return p.fn.call(p.context,t),!0;case 3:return p.fn.call(p.context,t,n),!0;case 4:return p.fn.call(p.context,t,n,r),!0;case 5:return p.fn.call(p.context,t,n,r,i),!0;case 6:return p.fn.call(p.context,t,n,r,i,s),!0}for(c=1,a=Array(d-1);c<d;c++)a[c-1]=arguments[c];p.fn.apply(p.context,a)}else{var l,h=p.length;for(c=0;c<h;c++)switch(p[c].once&&this.removeListener(e,p[c].fn,void 0,!0),d){case 1:p[c].fn.call(p[c].context);break;case 2:p[c].fn.call(p[c].context,t);break;case 3:p[c].fn.call(p[c].context,t,n);break;case 4:p[c].fn.call(p[c].context,t,n,r);break;default:if(!a)for(l=1,a=Array(d-1);l<d;l++)a[l-1]=arguments[l];p[c].fn.apply(p[c].context,a)}}return!0},eS.prototype.on=function(e,t,n){return eb(this,e,t,n,!1)},eS.prototype.once=function(e,t,n){return eb(this,e,t,n,!0)},eS.prototype.removeListener=function(e,t,n,r){var i=ey?ey+e:e;if(!this._events[i])return this;if(!t)return eT(this,i),this;var s=this._events[i];if(s.fn)s.fn!==t||r&&!s.once||n&&s.context!==n||eT(this,i);else{for(var o=0,a=[],c=s.length;o<c;o++)(s[o].fn!==t||r&&!s[o].once||n&&s[o].context!==n)&&a.push(s[o]);a.length?this._events[i]=1===a.length?a[0]:a:eT(this,i)}return this},eS.prototype.removeAllListeners=function(e){var t;return e?(t=ey?ey+e:e,this._events[t]&&eT(this,t)):(this._events=new eC,this._eventsCount=0),this},eS.prototype.off=eS.prototype.removeListener,eS.prototype.addListener=eS.prototype.on,eS.prefixed=ey,eS.EventEmitter=eS,e_=eS;var ek=function(e){return e.Data="data",e.Media="media",e}({}),eR=function(e){return e.BrowserIncompatible="browser-incompatible",e.Disconnected="disconnected",e.InvalidID="invalid-id",e.InvalidKey="invalid-key",e.Network="network",e.PeerUnavailable="peer-unavailable",e.SslUnavailable="ssl-unavailable",e.ServerError="server-error",e.SocketError="socket-error",e.SocketClosed="socket-closed",e.UnavailableID="unavailable-id",e.WebRTC="webrtc",e}({}),eP=function(e){return e.NegotiationFailed="negotiation-failed",e.ConnectionClosed="connection-closed",e}({}),ew=function(e){return e.NotOpenYet="not-open-yet",e.MessageToBig="message-too-big",e}({}),eE=function(e){return e.Binary="binary",e.BinaryUTF8="binary-utf8",e.JSON="json",e.None="raw",e}({}),ex=function(e){return e.Message="message",e.Disconnected="disconnected",e.Error="error",e.Close="close",e}({}),eD=function(e){return e.Heartbeat="HEARTBEAT",e.Candidate="CANDIDATE",e.Offer="OFFER",e.Answer="ANSWER",e.Open="OPEN",e.Error="ERROR",e.IdTaken="ID-TAKEN",e.InvalidKey="INVALID-KEY",e.Leave="LEAVE",e.Expire="EXPIRE",e}({});let eI="1.5.5";class eM extends e_.EventEmitter{start(e,t){this._id=e;let n=`${this._baseUrl}&id=${e}&token=${t}`;!this._socket&&this._disconnected&&(this._socket=new WebSocket(n+"&version="+eI),this._disconnected=!1,this._socket.onmessage=e=>{let t;try{t=JSON.parse(e.data),em.log("Server message received:",t)}catch(t){em.log("Invalid server message",e.data);return}this.emit(ex.Message,t)},this._socket.onclose=e=>{this._disconnected||(em.log("Socket closed.",e),this._cleanup(),this._disconnected=!0,this.emit(ex.Disconnected))},this._socket.onopen=()=>{this._disconnected||(this._sendQueuedMessages(),em.log("Socket open"),this._scheduleHeartbeat())})}_scheduleHeartbeat(){this._wsPingTimer=setTimeout(()=>{this._sendHeartbeat()},this.pingInterval)}_sendHeartbeat(){if(!this._wsOpen())return void em.log("Cannot send heartbeat, because socket closed");let e=JSON.stringify({type:eD.Heartbeat});this._socket.send(e),this._scheduleHeartbeat()}_wsOpen(){return!!this._socket&&1===this._socket.readyState}_sendQueuedMessages(){let e=[...this._messagesQueue];for(let t of(this._messagesQueue=[],e))this.send(t)}send(e){if(this._disconnected)return;if(!this._id)return void this._messagesQueue.push(e);if(!e.type)return void this.emit(ex.Error,"Invalid message");if(!this._wsOpen())return;let t=JSON.stringify(e);this._socket.send(t)}close(){this._disconnected||(this._cleanup(),this._disconnected=!0)}_cleanup(){this._socket&&(this._socket.onopen=this._socket.onmessage=this._socket.onclose=null,this._socket.close(),this._socket=void 0),clearTimeout(this._wsPingTimer)}constructor(e,t,n,r,i,s=5e3){super(),this.pingInterval=s,this._disconnected=!0,this._messagesQueue=[],this._baseUrl=(e?"wss://":"ws://")+t+":"+n+r+"peerjs?key="+i}}class eO{startConnection(e){let t=this._startPeerConnection();if(this.connection.peerConnection=t,this.connection.type===ek.Media&&e._stream&&this._addTracksToConnection(e._stream,t),e.originator){let n=this.connection,r={ordered:!!e.reliable},i=t.createDataChannel(n.label,r);n._initializeDataChannel(i),this._makeOffer()}else this.handleSDP("OFFER",e.sdp)}_startPeerConnection(){em.log("Creating RTCPeerConnection.");let e=new RTCPeerConnection(this.connection.provider.options.config);return this._setupListeners(e),e}_setupListeners(e){let t=this.connection.peer,n=this.connection.connectionId,r=this.connection.type,i=this.connection.provider;em.log("Listening for ICE candidates."),e.onicecandidate=e=>{e.candidate&&e.candidate.candidate&&(em.log(`Received ICE candidates for ${t}:`,e.candidate),i.socket.send({type:eD.Candidate,payload:{candidate:e.candidate,type:r,connectionId:n},dst:t}))},e.oniceconnectionstatechange=()=>{switch(e.iceConnectionState){case"failed":em.log("iceConnectionState is failed, closing connections to "+t),this.connection.emitError(eP.NegotiationFailed,"Negotiation of connection to "+t+" failed."),this.connection.close();break;case"closed":em.log("iceConnectionState is closed, closing connections to "+t),this.connection.emitError(eP.ConnectionClosed,"Connection to "+t+" closed."),this.connection.close();break;case"disconnected":em.log("iceConnectionState changed to disconnected on the connection with "+t);break;case"completed":e.onicecandidate=()=>{}}this.connection.emit("iceStateChanged",e.iceConnectionState)},em.log("Listening for data channel"),e.ondatachannel=e=>{em.log("Received data channel");let r=e.channel;i.getConnection(t,n)._initializeDataChannel(r)},em.log("Listening for remote stream"),e.ontrack=e=>{em.log("Received remote stream");let r=e.streams[0],s=i.getConnection(t,n);s.type===ek.Media&&this._addStreamToMediaConnection(r,s)}}cleanup(){em.log("Cleaning up PeerConnection to "+this.connection.peer);let e=this.connection.peerConnection;if(!e)return;this.connection.peerConnection=null,e.onicecandidate=e.oniceconnectionstatechange=e.ondatachannel=e.ontrack=()=>{};let t="closed"!==e.signalingState,n=!1,r=this.connection.dataChannel;r&&(n=!!r.readyState&&"closed"!==r.readyState),(t||n)&&e.close()}async _makeOffer(){let e=this.connection.peerConnection,t=this.connection.provider;try{let n=await e.createOffer(this.connection.options.constraints);em.log("Created offer."),this.connection.options.sdpTransform&&"function"==typeof this.connection.options.sdpTransform&&(n.sdp=this.connection.options.sdpTransform(n.sdp)||n.sdp);try{await e.setLocalDescription(n),em.log("Set localDescription:",n,`for:${this.connection.peer}`);let r={sdp:n,type:this.connection.type,connectionId:this.connection.connectionId,metadata:this.connection.metadata};if(this.connection.type===ek.Data){let e=this.connection;r={...r,label:e.label,reliable:e.reliable,serialization:e.serialization}}t.socket.send({type:eD.Offer,payload:r,dst:this.connection.peer})}catch(e){"OperationError: Failed to set local offer sdp: Called in wrong state: kHaveRemoteOffer"!=e&&(t.emitError(eR.WebRTC,e),em.log("Failed to setLocalDescription, ",e))}}catch(e){t.emitError(eR.WebRTC,e),em.log("Failed to createOffer, ",e)}}async _makeAnswer(){let e=this.connection.peerConnection,t=this.connection.provider;try{let n=await e.createAnswer();em.log("Created answer."),this.connection.options.sdpTransform&&"function"==typeof this.connection.options.sdpTransform&&(n.sdp=this.connection.options.sdpTransform(n.sdp)||n.sdp);try{await e.setLocalDescription(n),em.log("Set localDescription:",n,`for:${this.connection.peer}`),t.socket.send({type:eD.Answer,payload:{sdp:n,type:this.connection.type,connectionId:this.connection.connectionId},dst:this.connection.peer})}catch(e){t.emitError(eR.WebRTC,e),em.log("Failed to setLocalDescription, ",e)}}catch(e){t.emitError(eR.WebRTC,e),em.log("Failed to create answer, ",e)}}async handleSDP(e,t){t=new RTCSessionDescription(t);let n=this.connection.peerConnection,r=this.connection.provider;em.log("Setting remote description",t);try{await n.setRemoteDescription(t),em.log(`Set remoteDescription:${e} for:${this.connection.peer}`),"OFFER"===e&&await this._makeAnswer()}catch(e){r.emitError(eR.WebRTC,e),em.log("Failed to setRemoteDescription, ",e)}}async handleCandidate(e){em.log("handleCandidate:",e);try{await this.connection.peerConnection.addIceCandidate(e),em.log(`Added ICE candidate for:${this.connection.peer}`)}catch(e){this.connection.provider.emitError(eR.WebRTC,e),em.log("Failed to handleCandidate, ",e)}}_addTracksToConnection(e,t){if(em.log(`add tracks from stream ${e.id} to peer connection`),!t.addTrack)return em.error("Your browser does't support RTCPeerConnection#addTrack. Ignored.");e.getTracks().forEach(n=>{t.addTrack(n,e)})}_addStreamToMediaConnection(e,t){em.log(`add stream ${e.id} to media connection ${t.connectionId}`),t.addStream(e)}constructor(e){this.connection=e}}class eL extends e_.EventEmitter{emitError(e,t){em.error("Error:",t),this.emit("error",new eA(`${e}`,t))}}class eA extends Error{constructor(e,t){"string"==typeof t?super(t):(super(),Object.assign(this,t)),this.type=e}}class ej extends eL{get open(){return this._open}constructor(e,t,n){super(),this.peer=e,this.provider=t,this.options=n,this._open=!1,this.metadata=n.metadata}}class eB extends ej{get type(){return ek.Media}get localStream(){return this._localStream}get remoteStream(){return this._remoteStream}_initializeDataChannel(e){this.dataChannel=e,this.dataChannel.onopen=()=>{em.log(`DC#${this.connectionId} dc connection success`),this.emit("willCloseOnRemote")},this.dataChannel.onclose=()=>{em.log(`DC#${this.connectionId} dc closed for:`,this.peer),this.close()}}addStream(e){em.log("Receiving stream",e),this._remoteStream=e,super.emit("stream",e)}handleMessage(e){let t=e.type,n=e.payload;switch(e.type){case eD.Answer:this._negotiator.handleSDP(t,n.sdp),this._open=!0;break;case eD.Candidate:this._negotiator.handleCandidate(n.candidate);break;default:em.warn(`Unrecognized message type:${t} from peer:${this.peer}`)}}answer(e,t={}){if(this._localStream)return void em.warn("Local stream already exists on this MediaConnection. Are you answering a call twice?");for(let n of(this._localStream=e,t&&t.sdpTransform&&(this.options.sdpTransform=t.sdpTransform),this._negotiator.startConnection({...this.options._payload,_stream:e}),this.provider._getMessages(this.connectionId)))this.handleMessage(n);this._open=!0}close(){this._negotiator&&(this._negotiator.cleanup(),this._negotiator=null),this._localStream=null,this._remoteStream=null,this.provider&&(this.provider._removeConnection(this),this.provider=null),this.options&&this.options._stream&&(this.options._stream=null),this.open&&(this._open=!1,super.emit("close"))}constructor(e,t,n){super(e,t,n),this._localStream=this.options._stream,this.connectionId=this.options.connectionId||eB.ID_PREFIX+ef.randomToken(),this._negotiator=new eO(this),this._localStream&&this._negotiator.startConnection({_stream:this._localStream,originator:!0})}}eB.ID_PREFIX="mc_";class eU{_buildRequest(e){let t=this._options.secure?"https":"http",{host:n,port:r,path:i,key:s}=this._options,o=new URL(`${t}://${n}:${r}${i}${s}/${e}`);return o.searchParams.set("ts",`${Date.now()}${Math.random()}`),o.searchParams.set("version",eI),fetch(o.href,{referrerPolicy:this._options.referrerPolicy})}async retrieveId(){try{let e=await this._buildRequest("id");if(200!==e.status)throw Error(`Error. Status:${e.status}`);return e.text()}catch(t){em.error("Error retrieving ID",t);let e="";throw"/"===this._options.path&&this._options.host!==ef.CLOUD_HOST&&(e=" If you passed in a `path` to your self-hosted PeerServer, you'll also need to pass in that same path when creating a new Peer."),Error("Could not get an ID from the server."+e)}}async listAllPeers(){try{let e=await this._buildRequest("peers");if(200!==e.status){if(401===e.status){let e="";throw e=this._options.host===ef.CLOUD_HOST?"It looks like you're using the cloud server. You can email team@peerjs.com to enable peer listing for your API key.":"You need to enable `allow_discovery` on your self-hosted PeerServer to use this feature.",Error("It doesn't look like you have permission to list peers IDs. "+e)}throw Error(`Error. Status:${e.status}`)}return e.json()}catch(e){throw em.error("Error retrieving list peers",e),Error("Could not get list peers from the server."+e)}}constructor(e){this._options=e}}class eF extends ej{get type(){return ek.Data}_initializeDataChannel(e){this.dataChannel=e,this.dataChannel.onopen=()=>{em.log(`DC#${this.connectionId} dc connection success`),this._open=!0,this.emit("open")},this.dataChannel.onmessage=e=>{em.log(`DC#${this.connectionId} dc onmessage:`,e.data)},this.dataChannel.onclose=()=>{em.log(`DC#${this.connectionId} dc closed for:`,this.peer),this.close()}}close(e){if(e?.flush)return void this.send({__peerData:{type:"close"}});this._negotiator&&(this._negotiator.cleanup(),this._negotiator=null),this.provider&&(this.provider._removeConnection(this),this.provider=null),this.dataChannel&&(this.dataChannel.onopen=null,this.dataChannel.onmessage=null,this.dataChannel.onclose=null,this.dataChannel=null),this.open&&(this._open=!1,super.emit("close"))}send(e,t=!1){return this.open?this._send(e,t):void this.emitError(ew.NotOpenYet,"Connection is not open. You should listen for the `open` event before sending messages.")}async handleMessage(e){let t=e.payload;switch(e.type){case eD.Answer:await this._negotiator.handleSDP(e.type,t.sdp);break;case eD.Candidate:await this._negotiator.handleCandidate(t.candidate);break;default:em.warn("Unrecognized message type:",e.type,"from peer:",this.peer)}}constructor(e,t,n){super(e,t,n),this.connectionId=this.options.connectionId||eF.ID_PREFIX+eh(),this.label=this.options.label||this.connectionId,this.reliable=!!this.options.reliable,this._negotiator=new eO(this),this._negotiator.startConnection(this.options._payload||{originator:!0,reliable:this.reliable})}}eF.ID_PREFIX="dc_",eF.MAX_BUFFERED_AMOUNT=8388608;class eN extends eF{get bufferSize(){return this._bufferSize}_initializeDataChannel(e){super._initializeDataChannel(e),this.dataChannel.binaryType="arraybuffer",this.dataChannel.addEventListener("message",e=>this._handleDataMessage(e))}_bufferedSend(e){(this._buffering||!this._trySend(e))&&(this._buffer.push(e),this._bufferSize=this._buffer.length)}_trySend(e){if(!this.open)return!1;if(this.dataChannel.bufferedAmount>eF.MAX_BUFFERED_AMOUNT)return this._buffering=!0,setTimeout(()=>{this._buffering=!1,this._tryBuffer()},50),!1;try{this.dataChannel.send(e)}catch(e){return em.error(`DC#:${this.connectionId} Error when sending:`,e),this._buffering=!0,this.close(),!1}return!0}_tryBuffer(){if(!this.open||0===this._buffer.length)return;let e=this._buffer[0];this._trySend(e)&&(this._buffer.shift(),this._bufferSize=this._buffer.length,this._tryBuffer())}close(e){if(e?.flush)return void this.send({__peerData:{type:"close"}});this._buffer=[],this._bufferSize=0,super.close()}constructor(...e){super(...e),this._buffer=[],this._bufferSize=0,this._buffering=!1}}class ez extends eN{close(e){super.close(e),this._chunkedData={}}_handleDataMessage({data:e}){let t=i(e),n=t.__peerData;if(n)return"close"===n.type?void this.close():void this._handleChunk(t);this.emit("data",t)}_handleChunk(e){let t=e.__peerData,n=this._chunkedData[t]||{data:[],count:0,total:e.total};if(n.data[e.n]=new Uint8Array(e.data),n.count++,this._chunkedData[t]=n,n.total===n.count){delete this._chunkedData[t];let e=function(e){let t=0;for(let n of e)t+=n.byteLength;let n=new Uint8Array(t),r=0;for(let t of e)n.set(t,r),r+=t.byteLength;return n}(n.data);this._handleDataMessage({data:e})}}_send(e,t){let n=s(e);return n instanceof Promise?this._send_blob(n):!t&&n.byteLength>this.chunker.chunkedMTU?void this._sendChunks(n):void this._bufferedSend(n)}async _send_blob(e){let t=await e;if(t.byteLength>this.chunker.chunkedMTU)return void this._sendChunks(t);this._bufferedSend(t)}_sendChunks(e){let t=this.chunker.chunk(e);for(let e of(em.log(`DC#${this.connectionId} Try to send ${t.length} chunks...`),t))this.send(e,!0)}constructor(e,t,r){super(e,t,r),this.chunker=new n,this.serialization=eE.Binary,this._chunkedData={}}}class e$ extends eN{_handleDataMessage({data:e}){super.emit("data",e)}_send(e,t){this._bufferedSend(e)}constructor(...e){super(...e),this.serialization=eE.None}}class eV extends eN{_handleDataMessage({data:e}){let t=this.parse(this.decoder.decode(e)),n=t.__peerData;if(n&&"close"===n.type)return void this.close();this.emit("data",t)}_send(e,t){let n=this.encoder.encode(this.stringify(e));if(n.byteLength>=ef.chunkedMTU)return void this.emitError(ew.MessageToBig,"Message too big for JSON channel");this._bufferedSend(n)}constructor(...e){super(...e),this.serialization=eE.JSON,this.encoder=new TextEncoder,this.decoder=new TextDecoder,this.stringify=JSON.stringify,this.parse=JSON.parse}}class eG extends eL{get id(){return this._id}get options(){return this._options}get open(){return this._open}get socket(){return this._socket}get connections(){let e=Object.create(null);for(let[t,n]of this._connections)e[t]=n;return e}get destroyed(){return this._destroyed}get disconnected(){return this._disconnected}_createServerConnection(){let e=new eM(this._options.secure,this._options.host,this._options.port,this._options.path,this._options.key,this._options.pingInterval);return e.on(ex.Message,e=>{this._handleMessage(e)}),e.on(ex.Error,e=>{this._abort(eR.SocketError,e)}),e.on(ex.Disconnected,()=>{this.disconnected||(this.emitError(eR.Network,"Lost connection to server."),this.disconnect())}),e.on(ex.Close,()=>{this.disconnected||this._abort(eR.SocketClosed,"Underlying socket is already closed.")}),e}_initialize(e){this._id=e,this.socket.start(e,this._options.token)}_handleMessage(e){let t=e.type,n=e.payload,r=e.src;switch(t){case eD.Open:this._lastServerId=this.id,this._open=!0,this.emit("open",this.id);break;case eD.Error:this._abort(eR.ServerError,n.msg);break;case eD.IdTaken:this._abort(eR.UnavailableID,`ID "${this.id}" is taken`);break;case eD.InvalidKey:this._abort(eR.InvalidKey,`API KEY "${this._options.key}" is invalid`);break;case eD.Leave:em.log(`Received leave message from ${r}`),this._cleanupPeer(r),this._connections.delete(r);break;case eD.Expire:this.emitError(eR.PeerUnavailable,`Could not connect to peer ${r}`);break;case eD.Offer:{let e=n.connectionId,t=this.getConnection(r,e);if(t&&(t.close(),em.warn(`Offer received for existing Connection ID:${e}`)),n.type===ek.Media){let i=new eB(r,this,{connectionId:e,_payload:n,metadata:n.metadata});t=i,this._addConnection(r,t),this.emit("call",i)}else{if(n.type!==ek.Data)return void em.warn(`Received malformed connection type:${n.type}`);let i=new this._serializers[n.serialization](r,this,{connectionId:e,_payload:n,metadata:n.metadata,label:n.label,serialization:n.serialization,reliable:n.reliable});t=i,this._addConnection(r,t),this.emit("connection",i)}for(let n of this._getMessages(e))t.handleMessage(n);break}default:{if(!n)return void em.warn(`You received a malformed message from ${r} of type ${t}`);let i=n.connectionId,s=this.getConnection(r,i);s&&s.peerConnection?s.handleMessage(e):i?this._storeMessage(i,e):em.warn("You received an unrecognized message:",e)}}}_storeMessage(e,t){this._lostMessages.has(e)||this._lostMessages.set(e,[]),this._lostMessages.get(e).push(t)}_getMessages(e){let t=this._lostMessages.get(e);return t?(this._lostMessages.delete(e),t):[]}connect(e,t={}){if(t={serialization:"default",...t},this.disconnected){em.warn("You cannot connect to a new Peer because you called .disconnect() on this Peer and ended your connection with the server. You can create a new Peer to reconnect, or call reconnect on this peer if you believe its ID to still be available."),this.emitError(eR.Disconnected,"Cannot connect to new Peer after disconnecting from server.");return}let n=new this._serializers[t.serialization](e,this,t);return this._addConnection(e,n),n}call(e,t,n={}){if(this.disconnected){em.warn("You cannot connect to a new Peer because you called .disconnect() on this Peer and ended your connection with the server. You can create a new Peer to reconnect."),this.emitError(eR.Disconnected,"Cannot connect to new Peer after disconnecting from server.");return}if(!t)return void em.error("To call a peer, you must provide a stream from your browser's `getUserMedia`.");let r=new eB(e,this,{...n,_stream:t});return this._addConnection(e,r),r}_addConnection(e,t){em.log(`add connection ${t.type}:${t.connectionId} to peerId:${e}`),this._connections.has(e)||this._connections.set(e,[]),this._connections.get(e).push(t)}_removeConnection(e){let t=this._connections.get(e.peer);if(t){let n=t.indexOf(e);-1!==n&&t.splice(n,1)}this._lostMessages.delete(e.connectionId)}getConnection(e,t){let n=this._connections.get(e);if(!n)return null;for(let e of n)if(e.connectionId===t)return e;return null}_delayedAbort(e,t){setTimeout(()=>{this._abort(e,t)},0)}_abort(e,t){em.error("Aborting!"),this.emitError(e,t),this._lastServerId?this.disconnect():this.destroy()}destroy(){this.destroyed||(em.log(`Destroy peer with ID:${this.id}`),this.disconnect(),this._cleanup(),this._destroyed=!0,this.emit("close"))}_cleanup(){for(let e of this._connections.keys())this._cleanupPeer(e),this._connections.delete(e);this.socket.removeAllListeners()}_cleanupPeer(e){let t=this._connections.get(e);if(t)for(let e of t)e.close()}disconnect(){if(this.disconnected)return;let e=this.id;em.log(`Disconnect peer with ID:${e}`),this._disconnected=!0,this._open=!1,this.socket.close(),this._lastServerId=e,this._id=null,this.emit("disconnected",e)}reconnect(){if(this.disconnected&&!this.destroyed)em.log(`Attempting reconnection to server with ID ${this._lastServerId}`),this._disconnected=!1,this._initialize(this._lastServerId);else if(this.destroyed)throw Error("This peer cannot reconnect to the server. It has already been destroyed.");else if(this.disconnected||this.open)throw Error(`Peer ${this.id} cannot reconnect because it is not disconnected from the server!`);else em.error("In a hurry? We're still trying to make the initial connection!")}listAllPeers(e=e=>{}){this._api.listAllPeers().then(t=>e(t)).catch(e=>this._abort(eR.ServerError,e))}constructor(e,t){let n;if(super(),this._serializers={raw:e$,json:eV,binary:ez,"binary-utf8":ez,default:ez},this._id=null,this._lastServerId=null,this._destroyed=!1,this._disconnected=!1,this._open=!1,this._connections=new Map,this._lostMessages=new Map,e&&e.constructor==Object?t=e:e&&(n=e.toString()),t={debug:0,host:ef.CLOUD_HOST,port:ef.CLOUD_PORT,path:"/",key:eG.DEFAULT_KEY,token:ef.randomToken(),config:ef.defaultConfig,referrerPolicy:"strict-origin-when-cross-origin",serializers:{},...t},this._options=t,this._serializers={...this._serializers,...this.options.serializers},"/"===this._options.host&&(this._options.host=window.location.hostname),this._options.path&&("/"!==this._options.path[0]&&(this._options.path="/"+this._options.path),"/"!==this._options.path[this._options.path.length-1]&&(this._options.path+="/")),void 0===this._options.secure&&this._options.host!==ef.CLOUD_HOST?this._options.secure=ef.isSecure():this._options.host==ef.CLOUD_HOST&&(this._options.secure=!0),this._options.logFunction&&em.setLogFunction(this._options.logFunction),em.logLevel=this._options.debug||0,this._api=new eU(t),this._socket=this._createServerConnection(),!ef.supports.audioVideo&&!ef.supports.data)return void this._delayedAbort(eR.BrowserIncompatible,"The current browser does not support WebRTC");if(n&&!ef.validateId(n))return void this._delayedAbort(eR.InvalidID,`ID "${n}" is invalid`);n?this._initialize(n):this._api.retrieveId().then(e=>this._initialize(e)).catch(e=>this._abort(eR.ServerError,e))}}eG.DEFAULT_KEY="peerjs",window.peerjs={Peer:eG,util:ef},window.Peer=eG})();

;function validRules(input) {
  if (!input || typeof input !== "object") return false;
  const limits = {
    minutes: [0, 180],
    limit: [1, 12],
    prep: [5, 300],
    speed: [25, 300],
    seed: [0, 99999999]
  };
  return Object.keys(limits).every((key) => {
    const v = input[key];
    return Number.isInteger(v) && v >= limits[key][0] && v <= limits[key][1];
  });
}
function bounded(v) {
  return typeof v === "number" && Number.isInteger(v) && v >= 100 && v <= 5e3 ? v : 100;
}
function validClocks(a) {
  return Array.isArray(a) && a.length === 2 && a.every((n) => Number.isFinite(n) && Math.abs(n) < 2e4);
}
const names =
  "Empty,Pawn,Knight,Bishop,Rook,Queen,King,Archbishop,Chancellor,Royal Guard,Pegasus,Oracle,Fortress,Scout,Cleric,Sentinel,Regent,Empress,High Oracle,Juggernaut,Sovereign".split(
    ",",
  );
const desc = [
  "",
  "Forward, capture diagonally",
  "2 × 1 jump",
  "Diagonal",
  "Straight",
  "Straight or diagonal",
  "One step",
  "Bishop + knight",
  "Rook + knight",
  "One step",
  "Knight + 3 × 1 jump",
  "Bishop + straight 2",
  "Rook + diagonal 2",
  "Pawn + forward knight",
  "Pawn + diagonal 2",
  "Pawn + straight 1",
  "Queen 2 + forward leap 3",
  "Queen + knight",
  "Queen + diagonal leap 2",
  "Queen + straight leap 2",
  "Queen + 3 × 1 jump",
];
const recipes = {
  23: 7,
  24: 8,
  34: 5,
  11: 9,
  22: 10,
  33: 11,
  44: 12,
  12: 13,
  13: 14,
  14: 15,
  15: 16,
  25: 17,
  35: 18,
  45: 19,
  55: 20,
};
const val = [
    0, 1, 3, 3.2, 5, 9, 1000, 7, 8, 2, 5, 5, 7, 2, 2, 3, 4, 11, 10, 10, 12,
  ],
  abs = Math.abs,
  sg = Math.sign,
  X = (i) => i % 8,
  Y = (i) => i >> 3,
  sq = (i) => "abcdefgh"[X(i)] + (8 - Y(i)),
  color = (t) => (t > 0 ? "White" : "Black");
function base(limit = 3) {
  let a = [4, 2, 3, 5, 6, 3, 2, 4];
  return {
    b: [
      ...a.map((x) => -x),
      ...Array(8).fill(-1),
      ...Array(32).fill(0),
      ...Array(8).fill(1),
      ...a,
    ],
    t: 1,
    r: [0, 7, 56, 63],
    e: -1,
    h: 0,
    f: [limit, limit],
    cool: {},
  };
}
function fuse(a, b) {
  return a * b > 0
    ? sg(a) * (recipes[[abs(a), abs(b)].sort().join("")] || 0)
    : 0;
}
function randomArmy(seed) {
  let g = base(),
    n = seed | 0,
    rand = (m) => ((n = (Math.imul(n, 1664525) + 1013904223) >>> 0) >>> 8) % m;
  for (let k = 0; k < 24; k++) {
    let i = 56 + rand(8),
      j = 56 + rand(8);
    if (i != 60 && j != 60) [g.b[i], g.b[j]] = [g.b[j], g.b[i]];
  }
  for (let k = 0; k < 3; k++) {
    let i = 48 + rand(16),
      j = 48 + rand(16),
      p = fuse(g.b[i], g.b[j]);
    if (p && i != j) {
      g.b[i] = 0;
      g.b[j] = p;
    }
  }
  for (let i = 48; i < 64; i++) g.b[i ^ 56] = -g.b[i];
  g.r = [];
  return check(g, 1) || check(g, -1) ? randomArmy(seed + 1) : g;
}
function targets(g, i, attack = false) {
  let { b } = g,
    p = abs(b[i]),
    t = sg(b[i]),
    x = X(i),
    y = Y(i),
    out = new Set();
  function ray(dx, dy, len = 1) {
    for (let k = 1; k <= len; k++) {
      let a = x + k * dx,
        c = y + k * dy,
        j = a + 8 * c;
      if (a < 0 || a > 7 || c < 0 || c > 7) break;
      if (attack || b[j] * t <= 0) out.add(j);
      if (b[j]) break;
    }
  }
  if ([1, 13, 14, 15].includes(p)) {
    let j = i - t * 8;
    if (!attack && b[j] === 0) {
      out.add(j);
      if (y === (t > 0 ? 6 : 1) && !b[j - t * 8]) out.add(j - t * 8);
    }
    for (let dx of [-1, 1])
      if (attack || b[j + dx] || j + dx === g.e) ray(dx, -t);
  }
  if (p === 16) ray(0, -3 * t);
  for (let a of [-1, 1])
    for (let d of [-1, 1]) {
      let diag = [3, 5, 7, 11, 17, 18, 19, 20].includes(p)
        ? 7
        : [12, 14, 16].includes(p)
          ? 2
          : [6, 9].includes(p)
            ? 1
            : 0;
      let line = [4, 5, 8, 12, 17, 18, 19, 20].includes(p)
        ? 7
        : [11, 16].includes(p)
          ? 2
          : [6, 9, 15].includes(p)
            ? 1
            : 0;
      ray(a, d, diag);
      if (a === 1) {
        ray(d, 0, line);
        ray(0, d, line);
      }
      if (p === 18) ray(2 * a, 2 * d);
      if (p === 19) ray(a === 1 ? 2 * d : 0, a === 1 ? 0 : 2 * d);
      if ([2, 7, 8, 10, 17].includes(p) || (p === 13 && d === -t)) {
        ray(a * 2, d);
        ray(a, d * 2);
      }
      if ([10, 20].includes(p)) {
        ray(a * 3, d);
        ray(a, d * 3);
      }
    }
  return [...out];
}
function check(g, t, j = g.b.indexOf(t * 6)) {
  return g.b.some((p, i) => p * t < 0 && targets(g, i, true).includes(j));
}
function apply(g, m) {
  let [i, j, z] = m,
    b = g.b.slice(),
    p = b[i],
    t = sg(p),
    f = g.f.slice(),
    capture = b[j];
  if (z === -1) {
    b[j] = fuse(p, b[j]);
    f[+(t < 0)]--;
  } else {
    if (
      j === g.e &&
      !capture &&
      [1, 13, 14, 15].includes(abs(p)) &&
      X(j) != X(i)
    )
      b[j + t * 8] = 0;
    if (abs(p) === 6 && abs(j - i) === 2) {
      let a = i + (j > i ? 3 : -4);
      b[a] = 0;
      b[(i + j) / 2] = 4 * t;
    }
    b[j] = z ? t * z : p;
  }
  b[i] = 0;
  return {
    ...g,
    b,
    f,
    t: -t,
    h: capture || abs(p) === 1 ? 0 : g.h + 1,
    e: abs(p) === 1 && abs(j - i) === 16 ? (i + j) / 2 : -1,
    r: g.r.filter(
      (k) => k !== i && k !== j && !(abs(p) === 6 && sg(k - 30) === t),
    ),
  };
}
function moves(g, t = g.t) {
  let out = [];
  g.b.forEach((p, i) => {
    if (p * t <= 0) return;
    function add(j, z = 0) {
      let m = [i, j, z];
      if (g.free || g.rt || (g.b[j] !== -6 * t && !check(apply(g, m), t)))
        out.push(m);
    }
    for (let j of targets(g, i))
      if (abs(p) === 1 && [0, 7].includes(Y(j)))
        for (let z of [5, 4, 3, 2]) add(j, z);
      else add(j);
    if (g.dynamic && g.f[+(t < 0)] > 0)
      g.b.forEach((q, j) => {
        if (
          i !== j &&
          abs(X(i) - X(j)) <= 1 &&
          abs(Y(i) - Y(j)) <= 1 &&
          fuse(p, q)
        )
          add(j, -1);
      });
    if (abs(p) === 6 && !g.rt && i === (t > 0 ? 60 : 4) && !check(g, t))
      for (let d of [-1, 1]) {
        let k = i + (d > 0 ? 3 : -4);
        if (
          g.r.includes(k) &&
          g.b[k] === 4 * t &&
          !g.b[i + d] &&
          !g.b[i + 2 * d] &&
          (d > 0 || !g.b[i - 3]) &&
          !check(apply(g, [i, i + d]), t)
        )
          add(i + 2 * d);
      }
  });
  return out;
}
function key(g) {
  return JSON.stringify([
    g.b,
    g.t,
    g.r,
    g.e >= 0 && moves(g).some(([i, j]) => j === g.e && abs(g.b[i]) === 1)
      ? g.e
      : -1,
    g.dynamic ? g.f : 0,
  ]);
}
function dead(g) {
  let a = g.b.map(abs).filter((p) => p && p !== 6);
  return (
    !a.length ||
    (a.length === 1 && [2, 3].includes(a[0])) ||
    (!g.dynamic &&
      a.every((p) => p === 3) &&
      new Set(g.b.flatMap((p, i) => (abs(p) === 3 ? [(X(i) + Y(i)) % 2] : [])))
        .size === 1)
  );
}
function elo(r, o, s, n) {
  return Math.max(
    100,
    Math.round(r + (n < 10 ? 64 : 32) * (s - 1 / (1 + 10 ** ((o - r) / 400)))),
  );
}
function score(g) {
  return g.b.reduce(
    (s, p, i) =>
      s + sg(p) * (val[abs(p)] - 0.025 * (abs(X(i) - 3.5) + abs(Y(i) - 3.5))),
    0,
  );
}
function search(g, ms, options) {
  let until = Date.now() + ms,
    cache = new Map(),
    best = options[0];
  function solve(b, d, a, beta) {
    if (Date.now() > until) throw 0;
    if (!d || b.rt) return score(b) * b.t;
    let a0 = a,
      k = key(b) + d;
    if (cache.has(k)) return cache.get(k);
    let list = b === g ? options : moves(b),
      v = -1e6;
    if (!list.length) return check(b, b.t) ? -50000 - d : 0;
    for (let m of list.sort(
      (x, y) => val[abs(b.b[y[1]])] - val[abs(b.b[x[1]])],
    )) {
      let q = -solve(apply(b, m), d - 1, -beta, -a);
      if (q > v) {
        v = q;
        if (b === g) candidate = m;
      }
      a = Math.max(v, a);
      if (a >= beta) return v;
    }
    if (v > a0) cache.set(k, v);
    return v;
  }
  let candidate;
  try {
    for (let d = 1; d <= 6; d++) {
      solve(g, d, -1e6, 1e6);
      best = candidate;
      if (g.rt) break;
    }
  } catch (e) {
    if (e) throw e;
  }
  return best;
}
;
let sprites = {};
function sprite(p) {
  let id = [p, S.skin, S.contrast].join();
  if (sprites[id]) return sprites[id];
  let c = document.createElement("canvas");
  c.width = c.height = 20;
  let a = c.getContext("2d"),
    k = abs(p),
    edge = p > 0 ? "#24192e" : "#170f28",
    face = p > 0 ? "#fff3ce" : "#493e73",
    shade = p > 0 ? "#d69962" : "#292043",
    gem = p > 0 ? "#e65747" : "#68fbd5";
  if (S.skin === "Jade") {
    face = p > 0 ? "#abffdb" : "#185866";
    shade = p > 0 ? "#5ac8ad" : "#112e46";
  }
  if (S.contrast) {
    face = p > 0 ? "white" : "#111";
    edge = p > 0 ? "black" : "white";
  }
  let rows =
    [
      "",
      "0 0 0 0 0 0 4 6 6 4 6 4 4 6",
      "0 0 0 4 6 8 10 12 12 6 4 6 8 8",
      "0 0 2 0 2 4 6 8 8 6 8 4 4 6",
      "0 0 0 10 10 10 10 8 6 6 6 6 6 8",
      "0 0 2 0 12 12 10 10 8 8 10 6 6 8",
      "0 2 6 2 2 10 12 10 8 8 10 6 6 8",
    ][k] || crowns[k - 7];
  let rect = (x, y, w, h, f) => {
    a.fillStyle = f;
    a.fillRect(x, y, w, h);
  };
  let body = (rows + " 10 12 12").split(" ").map(Number);
  for (let d of [1, 0])
    body.forEach((w, y) => {
      if (!w) return;
      let x = 10 - w / 2 - (k === 2 && y < 10 ? 2 : 0);
      rect(x - d, y - d, w + d * 2, 1 + d * 2, d ? edge : face);
      if (!d && w >= 4) rect(x + w - 2, y, 2, 1, shade);
    });
  rect(4, 16, 12, 1, shade);
  rect(6, 10, 8, 1, edge);
  rect(9, 10, 2, 1, gem);
  if (k === 2) {
    rect(6, 6, 2, 2, edge);
    rect(2, 9, 4, 1, edge);
  }
  if (k === 4 || k === 5)
    for (let i of [7, 11]) rect(i, 3, 2, k === 4 ? 2 : 3, edge);
  if (k === 3) {
    rect(10, 6, 2, 2, edge);
    rect(9, 8, 1, 1, edge);
  }
  if (k > 6) {
    crest(k, rect, face, edge, shade, gem);
    rect(5, 5, 10, 5, edge);
    rect(9, 2, 2, 2, gem);
    let masks = [
      0, 0, 0, 0, 0, 0, 0, 0x5f5, 0xf99, 0x69f, 0xafa, 0x696, 0xf6f, 0x24a,
      0x4e4, 0x66f, 0x9f6, 0xa5a, 0x6f6, 0xeae, 0xf9f,
    ];
    for (let i = 0; i < 12; i++)
      if ((masks[k] >> i) & 1) rect(6 + (i % 4) * 2, 6 + (i >> 2), 2, 1, gem);
  }
  return (sprites[id] = c.toDataURL());
}
function landscape(time = 0) {
  let a = sky.getContext("2d"),
    n = 4321,
    r = (m) => (n = (n * 16807) % 2147483647) % m,
    box = (x, y, w, h, f) => {
      a.fillStyle = f;
      a.fillRect(x | 0, y | 0, w, h);
    };
  for (let [i, f] of [
    "#242048",
    "#353067",
    "#514075",
    "#885180",
    "#c96377",
    "#f08b72",
    "#ffbf83",
  ].entries())
    box(0, 26 * i, 480, 28, f);
  for (let i = 0; i < 110; i++)
    box(r(480), r(104), 1, 1, Math.sin(i + time) > 0 ? "#fff8bb" : "#aa85af");
  for (let y = -32; y <= 32; y++) {
    let w = Math.sqrt(1024 - y * y) | 0;
    box(367 - w, 88 + y, w * 2, 1, "#ffe3a0");
  }
  for (let i = 0; i < 26; i++) {
    let x = ((r(550) + time * 2) % 550) - 65,
      y = 40 + r(100);
    box(x, y, r(55) + 13, 2, "#ffa99888");
    box(x + 12, y - 2, r(25), 2, "#ffa99888");
  }
  for (let l = 0; l < 3; l++)
    for (let x = 0; x < 480; x += 2)
      box(
        x,
        148 +
          l * 30 +
          Math.sin(x * 0.036 + l) * 17 +
          Math.cos(x * 0.12) * 4 +
          r(4),
        2,
        170,
        ["#865076", "#533962", "#30274c"][l],
      );
  function tower(x, y, w) {
    box(x, y, w, 164, "#281f42");
    box(x, y, 4, 160, "#513156");
    box(x - 2, y, w + 4, 4, "#171932");
    for (let i = 0; i < w; i++)
      box(x - 3 + i / 2, y - i, w + 6 - i, 1, "#211b39");
    box(x + w / 2, y - w - 12, 1, 16, "#211b39");
    box(x + w / 2, y - w - 12, 13, 5, "#ec605e");
    for (let k = 0; k < 3; k++)
      for (let i = 3; i < w - 1; i += 6)
        box(x + i, y + 9 + k * 12, 2, 5, r(3) ? "#ffae58" : "#151832");
  }
  tower(320, 106, 20);
  tower(287, 145, 20);
  tower(356, 135, 17);
  tower(338, 152, 18);
  tower(304, 141, 33);
  for (let x = 0; x < 480; x++) {
    let y = 213 + 16 * Math.sin(x * 0.027) + r(4);
    box(x, y, 1, 99, "#17172e");
    if (r(12) === 0)
      for (let i = 0; i < 26; i++)
        box(x - i / 4, y - 28 + i, i / 2 + 1, 6, "#17172e");
  }
  weather(box, time, r);
  for (let i = 0; i < 45; i++)
    box(r(480), 224 + r(38) + Math.sin(time + i) * 5, 2, 1, "#ffbf72");
}
let audio,
  beat = 0;
function tone(f, v = S.effects, d = 0.12) {
  if (!audio || S.mute) return;
  let o = audio.createOscillator(),
    a = audio.createGain();
  o.type = "triangle";
  o.frequency.value = f;
  a.gain.value = S.volume * v * 0.000014;
  a.gain.exponentialRampToValueAtTime(0.00001, audio.currentTime + d);
  o.connect(a).connect(audio.destination);
  o.start();
  o.stop(audio.currentTime + d);
}
document.addEventListener(
  "click",
  () => {
    audio ??= new AudioContext();
    audio.resume();
    tone(540, S.ui, 0.06);
  },
  true,
);
setInterval(musicTick, 40);
setInterval(() => {
  if (!document.hidden && S.background && !S.motion)
    landscape(Date.now() / 1300);
}, 110);
;
const $ = (s) => document.querySelector(s),
  main = $("main"),
  dialog = $("dialog"),
  modes = [
    "Fusion",
    "Classic",
    "Dynamic Fusion",
    "Sandbox",
    "Randomized",
    "Overdrive",
    "King’s Last Stand",
  ],
  types = [
    "Vs computer",
    "Same device",
    "Practice",
    "Watch bots",
    "Online friend",
  ];
const defaults = {
  name: "Knight",
  theme: "Dusk",
  skin: "Ivory",
  motion: matchMedia("(prefers-reduced-motion: reduce)").matches,
  background: true,
  contrast: false,
  particles: true,
  shake: true,
  animation: 180,
  volume: 65,
  music: true,
  tune: 25,
  effects: 65,
  ui: 20,
  mute: false,
  light: false,
  flip: false,
  rotate: false,
  coords: true,
  marks: true,
  confirm: false,
  promote: "Ask",
  evaluation: false,
  hints: true,
  minutes: 0,
  prep: 60,
  limit: 3,
  adaptive: true,
  strength: 600,
  seed: 1234,
  speed: 100,
  stun: "stun:stun.l.google.com:19302",
  signal: "",
  turn: "",
  user: "",
  quality: "High",
};
let D = {
    xp: 0,
    history: [],
    ratings: {},
    presets: [],
    stars: {},
    best: 0,
    scenes: [],
    ...JSON.parse(localStorage.getItem("uc01") || "{}"),
  },
  S = (D.settings = { ...defaults, ...D.settings });
const save = () => localStorage.setItem(slot, JSON.stringify(D)),
  esc = (s) =>
    String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;"),
  btn = (s, f, c = "") =>
    '<button class="' + c + '" onclick="' + esc(f) + '">' + s + "</button>",
  row = (s) => "<div class=row>" + s + "</div>",
  pic = (p) =>
    '<img draggable=false alt="' + names[abs(p)] + '" src="' + sprite(p) + '">',
  join = (a) => a.join(""),
  field = (k, l, opts, min = 0, max = 100) =>
    "<label>" +
    l +
    (opts
      ? "<select onchange=\"setting(this,'" +
        k +
        "')\">" +
        join(
          opts.map(
            (v) =>
              "<option " +
              (v === S[k] ? "selected" : "") +
              ">" +
              v +
              "</option>",
          ),
        ) +
        "</select>"
      : '<input aria-label="' +
        l +
        '" onchange="setting(this,\'' +
        k +
        "')\" " +
        (typeof S[k] === "boolean"
          ? "type=checkbox " + (S[k] ? "checked" : "")
          : typeof S[k] === "number"
            ? "type=number min=" + min + " max=" + max + " value=" + S[k]
            : 'maxlength=180 value="' + esc(S[k]) + '"') +
        ">") +
    "</label>";
function setting(el, k) {
  S[k] =
    el.type === "checkbox"
      ? el.checked
      : el.type === "number"
        ? Math.round(Math.max(+el.min, Math.min(+el.max, +el.value)))
        : el.value;
  if (el.type === "number") el.value = S[k];
  if (k === "quality") {
    S.particles = S.background = S.quality !== "Low";
    S.animation = S.quality === "Low" ? 0 : 150;
    settings();
  }
  save();
  document.body.classList.toggle("light", S.light);
}
function modal(title, s) {
  dialog.innerHTML =
    "<h2>" +
    title +
    "</h2>" +
    s +
    "<p>" +
    btn("Close", "dialog.close()") +
    "</p>";
  dialog.showModal();
}
const rating = (m = 0, o = false) =>
  D.ratings[(o ? "P" : "S") + m] || { r: 100, n: 0 };
let mode = 0,
  type = 0,
  g,
  phase = "home",
  sel = -1,
  legal = [],
  undo = [],
  redo = [],
  historyLog = [],
  captured = [],
  rep = [],
  last = [],
  flipped = false,
  side = 1,
  rule = {},
  editing = false,
  brush = 1,
  swap = false,
  remaining,
  clocks,
  tick,
  bot,
  over = "",
  prepLog = [],
  target,
  coach = "",
  advice = "",
  td,
  peerRating = 100;
function stop() {
  bot?.terminate();
  bot = null;
  clearTimeout(botTimer);
  td = null;
  dialog.close();
  phase = "menu";
}
function home() {
  stop();
  disconnect();
  timeline = [];
  phase = "home";
  document.body.classList.toggle("light", S.light);
  $("header").innerHTML =
    btn("UC  /  v0.2", "leave()") +
    row(
      btn("How to play", "guide()") +
        btn("Settings", "settings()") +
        btn(esc(S.name) + " · " + rating().r, "profile()"),
    );
  main.innerHTML =
    "<div class=hero>" +
    (identity ? banner() : "") +
    "<div class=tag>◆ &nbsp; THE CITADEL &nbsp; / &nbsp; v0.2</div><h1>ULTIMATE<br><span>CHESS</span></h1><div class=stack>" +
    btn("Play Fusion <small>VS COMPUTER</small>", "quick()", "primary") +
    btn("Learn to play <small>STEP BY STEP</small>", "intro()", "learn") +
    "<div class=grid>" +
    btn("Classic chess", "start(1,0)") +
    btn("Play a friend", "friends()") +
    "</div>" +
    btn("More games <small>ALL MODES</small>", "games()") +
    "</div></div><footer>" +
    row(
      btn(identity ? "Account" : "Sign in", "accounts()") +
        btn("Profile", "profile()") +
        btn("Collection", "collection()") +
        btn("Achievements", "awards()") +
        btn("Credits", "credits()"),
    ) +
    "<small>" +
    esc(D.history[0]?.label || "No recent matches") +
    " · " +
    D.presets.length +
    " presets</small></footer>";
  scrollTo(0, 0);
}
let training = false,
  untimed = false;
function quick() {
  start(0, 0);
  untimed = true;
  rule.minutes = 0;
  render();
}
function intro() {
  quick();
  training = true;
  flipped = false;
  target = 100;
  render();
}
function friends() {
  modal(
    "Play a friend",
    "<div class=stack>" +
      btn("Take turns on this device", "setup(1)") +
      btn("Play Fusion online", "setup(4);network()", "primary") +
      btn("Other online modes", "setup(4)") +
      "</div>",
  );
}
function games() {
  modal(
    "Choose a game",
    "<div class=stack>" +
      [
        "Combine two pieces before playing",
        "Play regular chess",
        "Combine pieces during the game",
        "Build your own board",
        "Try a shuffled army",
        "Move without waiting for turns",
        "Protect your king from waves",
      ]
        .map((line, i) =>
          btn(
            (i === 6 ? "Chess TD" : modes[i]) +
              "<span class=sub>" +
              line +
              "</span>",
            i === 6
              ? "campaign()"
              : i === 3
                ? "start(3,1)"
                : "setup(0," + i + ")",
          ),
        )
        .join("") +
      "</div>",
  );
}
function aim() {
  if (!training || over) return -1;
  if (phase === "prep" && !prepLog.length) return sel === 57 ? 58 : 57;
  if (phase === "play" && !historyLog.length) return sel === 52 ? 36 : 52;
  return -1;
}
function trainingPanel() {
  let step = aim(),
    lines = {
      57: "Tap the highlighted horse. In chess, it’s called a <b>knight</b>.",
      58: "Now tap the <b>bishop</b> next to it to combine them.",
      52: "You play White. Tap the highlighted <b>pawn</b> in front of your king.",
      36: "Tap the highlighted square to move two spaces. Pawns can do this on their first move.",
    };
  let info =
    step >= 0
      ? lines[step]
      : phase === "prep"
        ? "You made an <b>Archbishop</b>! It can move diagonally like a bishop or jump in an L like a knight."
        : g.t < 0
          ? "Watch Black’s move. Then it’s your turn."
          : historyLog.length === 2
            ? "Your turn again! Tap a white piece. Dots show where it can move. A ring marks a capture."
            : check(g, 1)
              ? "Your king is in check. Pick a move that keeps it safe."
              : "Trap the black king so it can’t escape an attack. That’s checkmate.";
  return (
    "<h2>Learn Fusion</h2><small>Practice · No timer or rating</small><div id=status></div><p aria-live=polite>" +
    info +
    "</p>" +
    (advice ? "<b>" + advice + "</b>" : "") +
    row(
      (phase === "prep" && prepLog.length
        ? btn("Make your first move", "ready();battle()", "primary")
        : historyLog.length >= 2 && g.t === 1
          ? btn("Show a move", "think(true)", "primary")
          : "") + btn("Exit lesson", "home()"),
    )
  );
}
function leave() {
  if (
    ["play", "prep", "td"].includes(phase) &&
    !confirm(
      training || phase !== "play" || mode === 3 || type === 2
        ? "Leave this game?"
        : "Leave this match? A rated match counts as a loss.",
    )
  )
    return;
  if (phase === "play" && !editing) resign();
  home();
}
function setup(t, m = 0) {
  stop();
  type = t;
  mode = m;
  main.innerHTML =
    "<section><h2>" +
    types[t] +
    "</h2><div class=grid>" +
    join(
      modes
        .slice(0, 6)
        .map((s, i) =>
          i === 3 && t === 4
            ? ""
            : btn(s, "setup(" + t + "," + i + ")", i === m ? "active" : ""),
        ),
    ) +
    "</div><p>" +
    help[m] +
    "</p>" +
    row(
      types
        .map((s, i) =>
          btn(
            s,
            "setup(" + i + "," + (m === 3 && i === 4 ? 0 : m) + ")",
            i === t ? "active" : "",
          ),
        )
        .join(""),
    ) +
    "<details><summary>Game settings</summary>" +
    (m === 5
      ? field("speed", "Cooldown %", null, 25, 300)
      : field("minutes", "Clock minutes · 0 unlimited", null, 0, 180)) +
    (m === 0
      ? field("prep", "Preparation seconds", null, 5, 300)
      : m === 2
        ? field("limit", "Fusions per side", null, 1, 12)
        : m === 4
          ? field("seed", "Army seed", null, 0, 99999999)
          : "") +
    ([0, 3].includes(t) ? difficulty() : "") +
    "</details>" +
    row(
      btn(
        t === 4 ? "Connect to friend" : "Start game",
        t === 4 ? "network()" : "start(mode,type)",
        "primary",
      ) + btn("Back", "home()"),
    ) +
    "</section>";
}
function difficulty() {
  return (
    field("adaptive", "Match my local Elo") +
    field("strength", "Fixed target · 100 beginner", null, 100, 2800) +
    "<small>Estimated strength only. Adaptive overrides fixed.</small>"
  );
}
function settings() {
  modal(
    "Settings",
    "<details open><summary>Display</summary>" +
      field("quality", "Graphics", ["Low", "Medium", "High", "Custom"]) +
      field("light", "Light theme") +
      field("motion", "Reduce motion") +
      field("contrast", "High contrast") +
      field("background", "Moving sky") +
      field("shake", "Screen shake") +
      field("particles", "Capture sparks") +
      field("animation", "Move duration (ms)", null, 0, 700) +
      btn(
        "Fullscreen",
        "document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()",
      ) +
      "</details><details><summary>Sound</summary>" +
      join(
        ["mute", "volume", "effects", "ui", "music", "tune"].map((k, i) =>
          field(
            k,
            [
              "Mute",
              "Master",
              "Effects",
              "Interface",
              "Music on",
              "Music level",
            ][i],
          ),
        ),
      ) +
      "</details><details><summary>Game</summary>" +
      difficulty() +
      field("minutes", "Minutes", null, 0, 180) +
      field("prep", "Preparation seconds", null, 5, 300) +
      field("flip", "Black at bottom") +
      field("rotate", "Rotate in local play") +
      field("marks", "Legal moves") +
      field("coords", "Coordinates") +
      field("confirm", "Confirm moves") +
      field("promote", "Promotion", [
        "Ask",
        "Queen",
        "Knight",
        "Bishop",
        "Rook",
      ]) +
      field("evaluation", "Material bar") +
      field("hints", "Tutorial tips") +
      "</details><details><summary>Networking</summary>" +
      networkFields() +
      "</details>",
  );
}
function profile() {
  let h = D.history;
  modal(
    "Profile",
    banner() +
      (phase === "home"
        ? row(btn("Account", "accounts()") + btn("Edit banner", "tailor()"))
        : "") +
      (!identity ? field("name", "Guest name") : "") +
      missions() +
      "<h3>Stats</h3>" +
      rank(rating().r) +
      " · Level " +
      (1 + Math.floor(D.xp / 100)) +
      " · " +
      D.xp +
      " XP<br>" +
      ["Win", "Loss", "Draw"]
        .map((x) => x + " " + h.filter((a) => a.result === x).length)
        .join(" / ") +
      "<h3>Solo · Peer (local)</h3>" +
      [0, 1, 2, 5]
        .map(
          (m) =>
            modes[m] +
            " &nbsp; " +
            [false, true]
              .map((o) => {
                let { r, n } = rating(m, o);
                return r + (n < 10 ? "*" : "");
              })
              .join(" / "),
        )
        .join("<br>") +
      "<p>* Provisional · unofficial</p>" +
      row(btn("Export save", "share(D)") + btn("Import save", "restore()")) +
      "<h3>Recent matches</h3>" +
      h
        .slice(0, 20)
        .map((x) => esc(x.label))
        .join("<br>"),
  );
}
function share(data) {
  modal(
    "Copy code",
    '<textarea rows=6 readonly onclick="this.select()">' +
      btoa(unescape(encodeURIComponent(JSON.stringify(data)))) +
      "</textarea>" +
      btn(
        "Copy",
        'navigator.clipboard.writeText(dialog.querySelector("textarea").value)',
      ),
  );
}
function readCode() {
  return JSON.parse(decodeURIComponent(escape(atob(prompt("Paste code")))));
}
function restore() {
  try {
    let d = readCode();
    if (
      !Array.isArray(d.history) ||
      !Array.isArray(d.presets) ||
      !Number.isFinite(d.xp) ||
      !d.settings
    )
      throw 0;
    d.settings = { ...defaults, ...d.settings };
    if (identity) d.settings.name = identity;
    for (let [k, v] of Object.entries(defaults))
      if (typeof d.settings[k] !== typeof v) throw 0;
    if (
      !Array.isArray(d.scenes) ||
      !d.stars ||
      !d.ratings ||
      Object.values(d.ratings).some(
        (a) => !Number.isInteger(a.r) || !Number.isInteger(a.n),
      ) ||
      !d.history.every((a) => typeof a.label === "string") ||
      !Number.isFinite(d.best)
    )
      throw 0;
    if (confirm("Replace local progress?")) {
      localStorage.setItem(slot, JSON.stringify(d));
      location.reload();
    }
  } catch {
    alert("Invalid save");
  }
}
function awards() {
  modal(
    "Achievements",
    [
      "Finish a match",
      "Win a match",
      "Reach 300 Elo",
      "Save a fusion",
      "Clear a campaign map",
      "Survive 10 waves",
    ]
      .map(
        (s, i) =>
          ([
            D.history.length,
            D.history.some((x) => x.result === "Win"),
            Object.values(D.ratings).some((x) => x.r >= 300),
            D.presets.length,
            Object.keys(D.stars).length,
            D.best >= 10,
          ][i]
            ? "◆ "
            : "◇ ") + s,
      )
      .join("<br>"),
  );
}
function collection() {
  modal(
    "Collection",
    field("theme", "Board", [
      "Dusk",
      "Ocean",
      ...(D.xp >= 50 ? ["Rose"] : []),
      ...(D.xp >= 150 ? ["Forest"] : []),
    ]) +
      field("skin", "Pieces", D.xp >= 100 ? ["Ivory", "Jade"] : ["Ivory"]) +
      "Rose at 50 XP · Jade at 100 · Forest at 150<h3>Armies</h3>" +
      D.presets
        .map((a, i) =>
          btn("Preset " + (i + 1), "start(0,0);loadPreset(" + i + ")"),
        )
        .join("") +
      book(),
  );
}
function book() {
  return (
    "<h3>Fusion recipes</h3>" +
    Object.entries(recipes)
      .map(
        ([pair, p]) =>
          '<div class=row><div style="width:48px"><img width=48 src="' +
          sprite(p) +
          '"></div><div><b>' +
          names[p] +
          "</b> · " +
          names[pair[0]] +
          " + " +
          names[pair[1]] +
          "<br>" +
          desc[p] +
          "</div></div>",
      )
      .join("")
  );
}
function getEngineSource() {
  const link = document.createElement("a");
  link.href =
    typeof standaloneGame === "undefined"
      ? "./stockfish-source.tar.gz"
      : "https://github.com/OtherShindo957/Ultimate-Chess/raw/refs/heads/main/stockfish-source.tar.gz";
  link.download = "stockfish-source.tar.gz";
  link.target = "_blank";
  link.rel = "noopener";
  link.click();
}
function credits() {
  modal(
    "Ultimate Chess v0.2",
    "PeerJS · WebRTC room introductions<br>Stockfish.js 17.1 lite single · Chess.com and Stockfish contributors · GPLv3<br>Pixelify Sans · SIL OFL<br>" +
      btn("Stockfish source", "getEngineSource()") +
      btn(
        "Third-party notices",
        'modal("Notices","<pre style=white-space:pre-wrap>"+esc(notices)+"</pre>")',
      ),
  );
}
const help = [
  "Select two allies to combine them on the second square. You can also swap within a rank. Three fusions per army.",
  "Trap the opposing king. Tap a piece to see its moves. Castling crosses two safe squares. Capture en passant immediately after a double pawn advance.",
  "Select adjacent allies to fuse instead of moving. A fusion must leave your king safe.",
  "Choose a brush, then tap squares. Switch to play to test your position.",
  "Mirrored armies from a shared seed. Castling is disabled.",
  "Both sides move continuously. Red bars indicate cooldown. Capture the king.",
  "Select a defender, then a square beside the path. Stop the invaders before they reach your king.",
];
function guide() {
  if (["play", "prep", "td", "waiting", "reveal"].includes(phase))
    return modal("Field guide", help[td ? 6 : mode] + book());
  modal(
    "How to play",
    row(
      btn("Mate in one", "puzzle(0)") +
        btn("Castling", "puzzle(1)") +
        btn("En passant", "puzzle(2)") +
        btn("Promotion", "puzzle(3)") +
        btn("Archbishop", "puzzle(4)"),
    ) +
      help
        .map(
          (s, i) =>
            "<h3>" +
            modes[i] +
            "</h3>" +
            s +
            "<br>" +
            btn("Try lesson", "lesson(" + i + ")"),
        )
        .join("") +
      "<h3>Multiplayer</h3>Host creates an offer. Guest pastes it and sends the answer back. Host applies the answer.<br>" +
      btn("Open connection tools", "dialog.close();setup(4);network()") +
      book(),
  );
}
function lesson(i) {
  if (!i) return intro();
  coach = "";
  if (i === 6) {
    dialog.close();
    beginTD(0);
    return;
  }
  start(i, 2);
  coach = [
    "Select b1 then c1 to make an Archbishop.",
    "Select e2, then move to e4. Look for the pawn’s two-square opening.",
    "Tap b1 then c1 to fuse in one turn.",
    "Place a queen on e4, then press Play.",
    "Inspect a back rank piece.",
    "Advance e2 to e4 and watch the red cooldown.",
  ][i];
  render();
}
function start(m, t, r = S) {
  training = untimed = false;
  stop();
  mode = m;
  type = t;
  timeline = [];
  declinedReview = false;
  rule = Object.fromEntries(
    ["limit", "minutes", "speed", "prep", "seed"].map((k) => [k, r[k]]),
  );
  side = t === 4 && !host ? -1 : 1;
  flipped = t === 4 ? side < 0 : S.flip;
  prepLog = [];
  coach = advice = over = "";
  undo = [];
  redo = [];
  last = [];
  historyLog = [];
  captured = [];
  rep = [];
  sel = -1;
  swap = false;
  g = m === 4 ? randomArmy(rule.seed) : base(rule.limit);
  g.rt = m === 5;
  g.dynamic = m === 2;
  editing = m === 3 && t !== 3;
  target = t === 4 ? peerRating : S.adaptive ? rating(m).r : S.strength;
  if (!m && t === 3) {
    g.b[1] = g.b[57] = 0;
    g.b[2] = -7;
    g.b[58] = 7;
  }
  if (!m && t !== 3) {
    phase = "prep";
    remaining = rule.prep;
    tick = Date.now();
    render();
  } else battle();
  scrollTo(0, 0);
}
function prepMove(b, i, j, s, change, log) {
  if (
    i === j ||
    !Number.isInteger(i) ||
    !Number.isInteger(j) ||
    i < 0 ||
    i > 63 ||
    j < 0 ||
    j > 63 ||
    b[i] * s <= 0 ||
    abs(b[i]) === 6 ||
    abs(b[j]) === 6
  )
    return false;
  if (change) {
    if (Y(i) !== Y(j)) return false;
    [b[i], b[j]] = [b[j], b[i]];
  } else {
    let p = fuse(b[i], b[j]);
    if (!p || log.filter((x) => !x[2]).length >= 3) return false;
    b[i] = 0;
    b[j] = p;
  }
  log.push([i, j, !!change]);
  return true;
}
function army(log, s) {
  if (!Array.isArray(log) || log.length > 120) throw Error("Army");
  let b = base().b,
    a = [];
  for (let m of log)
    if (!Array.isArray(m) || !prepMove(b, m[0], m[1], s, m[2], a))
      throw Error("Move");
  return b;
}
function replaceArmy(log) {
  let b = army(log, side);
  g.b = g.b.map((p, i) => ((i ^ (side > 0 ? 0 : 56)) >= 48 ? b[i] : p));
  prepLog = log.slice();
  sel = -1;
  render();
}
function mirror(log) {
  return log.map(([i, j, s]) => [i ^ 56, j ^ 56, s]);
}
function loadPreset(i) {
  try {
    replaceArmy(side > 0 ? D.presets[i] : mirror(D.presets[i]));
    dialog.close();
  } catch {
    alert("Invalid army");
  }
}
function ready() {
  if (phase !== "prep") return;
  if (type === 4) return netReady();
  if (type === 1 && side === 1) {
    phase = "pass";
    side = -1;
    flipped = true;
    prepLog = [];
    main.innerHTML =
      "<section>" +
      btn(
        "Pass to Black · Prepare",
        'phase="prep";remaining=rule.prep;tick=Date.now();sel=-1;render()',
      ) +
      "</section>";
    return;
  }
  if (type === 0) {
    let a = army([[1, 2, false]], -1);
    g.b.splice(0, 16, ...a.slice(0, 16));
  }
  reveal();
}
function reveal() {
  if (check(g, 1) || check(g, -1)) {
    g.b = base().b;
    advice = "A king would start in check. Both armies reset to standard.";
  }
  phase = "reveal";
  side = type === 4 ? side : 1;
  flipped = type === 4 ? side < 0 : S.flip;
  sel = -1;
  g.r = g.r.filter((i) => abs(g.b[i]) === 4);
  render();
}
function battle() {
  phase = "play";
  sel = -1;
  tick = Date.now();
  clocks = [rule.minutes * 60, rule.minutes * 60];
  rep = [key(g)];
  refresh();
}
function available(t) {
  return moves(g, t).filter(([i]) => !g.rt || !(g.cool[i] > nowGame()));
}
function own(t) {
  return type === 1 || type === 2 || (type !== 3 && side === t);
}
function refresh() {
  legal = editing ? [] : available(g.t);
  sel = -1;
  advice = "";
  if (!editing && !over) {
    if (
      (g.rt || g.free) &&
      (!g.b.includes(6) || !g.b.includes(-6)) &&
      mode !== 3
    )
      return finish(g.b.includes(6) ? 1 : -1, "King captured");
    if (
      !g.rt &&
      !g.free &&
      (mode !== 3 || (g.b.includes(6) && g.b.includes(-6)))
    ) {
      if (!legal.length)
        return check(g, g.t)
          ? finish(-g.t, "Checkmate")
          : finish(0, "Stalemate");
      if (
        mode !== 3 &&
        (dead(g) || g.h >= 100 || rep.filter((x) => x === key(g)).length >= 3)
      )
        return finish(
          0,
          dead(g)
            ? "Insufficient material"
            : g.h >= 100
              ? "Fifty moves"
              : "Repetition",
        );
    }
    if (type === 1 && S.rotate && !g.rt) flipped = g.t < 0;
  }
  render();
  think();
}
function tap(i) {
  if (
    !td &&
    training &&
    ((aim() >= 0 && i !== aim()) ||
      (phase === "prep" && prepLog.length) ||
      (phase === "play" && g.t === -1))
  )
    return;
  if (td) return deploy(i);
  if (editing) {
    remember();
    g.b[i] = brush;
    g.e = -1;
    g.r = [];
    coach = "";
    render();
    return;
  }
  if (over || !["play", "prep"].includes(phase)) return;
  let p = g.b[i];
  advice = "";
  if (phase === "prep") {
    let source = g.b[sel];
    if (
      sel >= 0 &&
      sel !== i &&
      prepLog.length < 120 &&
      prepMove(g.b, sel, i, side, swap, prepLog)
    ) {
      sel = -1;
      coach = "";
      tone(880);
      render();
      if (!swap) fusionScene(source, p, i);
      return;
    } else sel = i === sel || p * side <= 0 ? -1 : i;
    return render();
  }
  let choices = legal.filter((m) => m[0] === sel && m[1] === i);
  if (sel >= 0 && own(sg(g.b[sel])) && choices.length) {
    let m = choices[0];
    if (choices.length > 1) {
      let z =
        S.promote === "Ask"
          ? prompt("Promote to Q, R, B or N", "Q")?.toUpperCase()
          : ["", "", "N", "B", "R", "Q"][names.indexOf(S.promote)];
      m = choices.find((a) => "  NBRQ"[a[2]] === z);
      if (!m) return;
    }
    if (!training && S.confirm && !confirm(sq(sel) + " → " + sq(i) + "?"))
      return;
    return submit(m);
  }
  sel = sel === i || !p ? -1 : i;
  if (sel >= 0) legal = available(sg(p));
  if (coach && mode === 4) coach = "";
  render();
}
function submit(m) {
  if (type === 4) return netMove(m);
  let t = sg(g.b[m[0]]);
  if ((g.rt || g.t === t) && available(t).some((x) => String(x) === String(m)))
    commit(m, nowGame());
}
function remember() {
  undo.push(
    structuredClone({ g, historyLog, captured, rep, last, clocks, timeline }),
  );
  redo = [];
}
function travel(dir) {
  let a = dir ? redo : undo,
    b = dir ? undo : redo;
  if (!a.length) return;
  bot?.terminate();
  bot = null;
  b.push(
    structuredClone({ g, historyLog, captured, rep, last, clocks, timeline }),
  );
  ({ g, historyLog, captured, rep, last, clocks, timeline } = a.pop());
  over = "";
  phase = "play";
  tick = Date.now();
  refresh();
}
function nowGame() {
  return Date.now() + (type === 4 ? offset : 0);
}
function commit(m, time) {
  let [i, j, z] = m,
    p = g.b[i],
    q = g.b[j],
    cap = q || (!z && j === g.e && abs(p) === 1 ? -sg(p) : 0);
  if (mode === 3 || type === 2) remember();
  if (mode !== 3 && !g.rt && !training) timeline.push({ position: g, move: m });
  if (cap && z !== -1) captured.push(cap);
  historyLog.push(
    sq(i) +
      (z === -1 ? "+" : cap ? "×" : "–") +
      sq(j) +
      (z > 0 ? "=" + names[z] : ""),
  );
  last = m.slice(0, 2);
  g = apply(g, m);
  rep.push(key(g));
  coach = "";
  if (g.rt) {
    delete g.cool[i];
    g.cool[j] =
      time +
      ([0, 1000, 2000, 2500, 3000, 4000, 2000][abs(p)] * rule.speed) / 100;
    g.e = -1;
  }
  tone(cap ? 160 : 340);
  refresh();
  if (z === -1) {
    fusionScene(p, q, j);
    return;
  }
  if (cap && !over) shake(abs(cap) >= 4 ? 5 : 2);
  let a = $("#c" + i),
    b = $("#c" + j),
    im = b?.querySelector("img");
  if (!S.motion && !over && im && a) {
    im.animate(
      [
        {
          transform:
            "translate(" +
            (a.offsetLeft - b.offsetLeft) +
            "px," +
            (a.offsetTop - b.offsetTop) +
            "px)",
        },
        { transform: "none" },
      ],
      S.animation,
    );
    if (cap && S.particles)
      for (let k = 0; k < 9; k++) {
        let e = document.createElement("span");
        e.style =
          "position:absolute;width:6px;height:6px;background:#ffce5c;pointer-events:none;z-index:3";
        b.append(e);
        e.animate(
          [
            {},
            {
              transform:
                "translate(" +
                Math.cos(k * 7) * 45 +
                "px," +
                Math.sin(k * 7) * 45 +
                "px)",
              opacity: 0,
            },
          ],
          350,
        ).onfinish = () => e.remove();
      }
  }
}
function finish(w, why) {
  if (over) return;
  stop();
  phase = "done";
  over = why + " · " + (w ? color(w) + " wins" : "Draw");
  if (!training && mode !== 3 && [0, 1, 4].includes(type)) {
    let s = w ? +(w === side) : 0.5,
      result = ["Loss", "Draw", "Win"][s * 2],
      label = modes[mode] + " · " + result;
    if (type !== 1 && mode !== 4) {
      let a = rating(mode, type === 4),
        r = elo(a.r, target, s, a.n);
      D.ratings[(type === 4 ? "P" : "S") + mode] = { r, n: a.n + 1 };
      label += " · " + r + " (" + (r >= a.r ? "+" : "") + (r - a.r) + ")";
      over += " · " + label;
    }
    D.history.unshift({ result, label });
    const xp = awardMatch(result);
    if (xp) over += " · +" + xp + " XP";
    save();
  }
  render();
  finale(w, why);
}
function resign() {
  if (type === 4) send({ resign: true });
  finish(type === 1 ? -g.t : -side, "Resignation");
}
function draw() {
  if (type === 4) {
    send({ draw: true });
    advice = "Draw offered";
    render();
  } else if (type === 1 ? confirm("Accept draw?") : abs(score(g)) < 0.6)
    finish(0, "Agreement");
  else {
    advice = "Draw declined";
    render();
  }
}
function sandbox() {
  return (
    "<h3>Workshop</h3>" +
    row(
      btn(editing ? "Play" : "Edit", "editing=!editing;refresh()") +
        btn("Undo", "travel(false)") +
        btn("Redo", "travel(true)"),
    ) +
    (editing
      ? '<label>Brush<select onchange="brush=+this.value">' +
        join(
          names.map((n, i) =>
            [1, -1]
              .map(
                (t) =>
                  '<option value="' +
                  t * i +
                  '" ' +
                  (brush === t * i ? "selected" : "") +
                  ">" +
                  color(t) +
                  " " +
                  n +
                  "</option>",
              )
              .join(""),
          ),
        ) +
        "</select></label>" +
        row(
          btn("Clear", "remember();g.b.fill(0);g.r=[];render()") +
            btn(color(g.t) + " moves", "g.t*=-1;render()") +
            btn(g.free ? "Free" : "Check rules", "g.free=!g.free;render()") +
            btn(
              g.dynamic ? "Fusion on" : "Fusion off",
              "g.dynamic=!g.dynamic;render()",
            ) +
            btn(type === 0 ? "Bot on" : "Bot off", "type=type?0:1;render()") +
            btn("Save", "D.scenes.push(scene());save();render()") +
            btn("Share", "share(scene())") +
            btn("Import", "scenario()") +
            D.scenes
              .map((_, i) => btn("Load " + (i + 1), "scenario(" + i + ")"))
              .join(""),
        )
      : "")
  );
}
function scene() {
  return { b: g.b, t: g.t, free: g.free, dynamic: g.dynamic };
}
function scenario(i) {
  try {
    let a = i === undefined ? readCode() : D.scenes[i];
    if (
      !Array.isArray(a.b) ||
      a.b.length !== 64 ||
      a.b.some((p) => !Number.isInteger(p) || abs(p) > 20) ||
      abs(a.t) !== 1
    )
      throw 0;
    remember();
    g = {
      ...base(),
      b: a.b.slice(),
      t: +a.t,
      free: !!a.free,
      dynamic: !!a.dynamic,
      r: [],
    };
    render();
  } catch {
    alert("Invalid board");
  }
}
function render() {
  let prep = phase === "prep",
    rev = phase === "reveal",
    p = g.b[sel],
    tiles = {
      Dusk: ["#f5d39b", "#a56b63"],
      Ocean: ["#c3e6d6", "#548ca3"],
      Forest: ["#ecd996", "#73956c"],
      Rose: ["#ffe1db", "#bb7894"],
    }[S.theme] || ["white", "gray"];
  let html = "";
  for (let n = 0; n < 64; n++) {
    let i = flipped ? 63 - n : n,
      q = g.b[i];
    if (prep && q * side < 0) q = 0;
    let dot =
      sel >= 0 &&
      (training || S.marks) &&
      (prep
        ? swap
          ? Y(sel) === Y(i) && abs(q) !== 6
          : fuse(p, q)
        : legal.some((m) => m[0] === sel && m[1] === i));
    html +=
      '<button aria-label="' +
      sq(i) +
      " " +
      (q ? color(q) + " " + names[abs(q)] : "empty") +
      '" id=c' +
      i +
      " data-i=" +
      i +
      ' class="cell ' +
      (i === aim() ? "aim " : sel === i ? "sel " : dot ? "dot " : "") +
      (last.includes(i) ? "last" : "") +
      '" style="--tile:' +
      tiles[(X(i) + Y(i)) % 2] +
      '">' +
      (q ? pic(q) : "") +
      (S.coords
        ? "<i>" +
          (n % 8 === 0 ? 8 - Y(i) : "") +
          (n >= 56 ? sq(i)[0] : "") +
          "</i>"
        : "") +
      (g.rt ? "<em></em>" : "") +
      "</button>";
  }
  let panel =
    "<h2>" +
    modes[mode] +
    "</h2><div id=status></div>" +
    (type === 4 ? "<small id=ping></small>" : "") +
    (coach ? "<p>" + coach + "</p>" : "") +
    (advice ? "<p>" + advice + "</p>" : "");
  if (p) panel += "<p><b>" + names[abs(p)] + "</b> · " + desc[abs(p)] + "</p>";
  if (prep)
    panel +=
      "<p>" +
      (swap
        ? "Tap two pieces in the same row to swap them."
        : sel >= 0
          ? "Tap a marked teammate to combine them. Tap the same piece to cancel."
          : prepLog.length
            ? "Your army is ready. Start playing or combine another pair."
            : "Combine two of your pieces into one stronger piece, or play as you are.") +
      "</p>" +
      row(
        (!prepLog.length
          ? btn(
              "Try knight + bishop",
              "replaceArmy(side>0?[[57,58,false]]:[[1,2,false]]);fusionScene(side*2,side*3,side>0?58:2)",
              "learn",
            )
          : btn("Undo", "replaceArmy(prepLog.slice(0,-1))")) +
          btn(
            prepLog.length ? "Ready to play" : "Play without fusion",
            "ready()",
            "primary",
          ),
      ) +
      "<details><summary>Customize army</summary>" +
      row(
        btn(
          swap ? "Back to fusion" : "Swap positions",
          "swap=!swap;sel=-1;render()",
        ) +
          btn(
            "Save army",
            "D.presets.push(structuredClone(side>0?prepLog:mirror(prepLog)));save();render()",
          ) +
          D.presets
            .map((a, i) => btn("Load " + (i + 1), "loadPreset(" + i + ")"))
            .join("") +
          btn("Reset army", "replaceArmy([])"),
      ) +
      "</details>";
  else if (rev)
    panel += btn(
      "Start game",
      type === 4 ? "netBegin()" : "battle()",
      "primary",
    );
  else {
    if (mode === 3) panel += sandbox();
    if (mode === 2 && sel >= 0) {
      let combos = legal.filter((m) => m[0] === sel && m[2] === -1);
      if (combos.length)
        panel +=
          "<p>" +
          combos
            .map(
              (m) => sq(m[1]) + " → " + names[abs(fuse(g.b[sel], g.b[m[1]]))],
            )
            .join(" · ") +
          "</p>";
    }
    if (over && type !== 4)
      panel += btn(
        "Analyze position",
        'type=2;mode=3;phase="play";over="";g.rt=false;editing=true;render()',
      );
    if (S.evaluation)
      panel +=
        '<meter min=-12 max=12 value="' +
        score(g) +
        '"></meter> White material ' +
        score(g).toFixed(1);
    panel +=
      (type !== 4 && !g.rt && !editing && !over
        ? btn("Show a move", "think(true)", "primary")
        : "") +
      "<details><summary>Match options</summary><div id=log>" +
      historyLog.join("  ") +
      "</div><small>Taken · " +
      captured.map((x) => names[abs(x)]).join(", ") +
      "</small><p></p>" +
      row(
        btn("Flip", "flipped=!flipped;render()") +
          (over
            ? btn(
                "Rematch",
                type === 4 ? "rematch()" : "start(mode,type)",
                "primary",
              )
            : editing
              ? ""
              : "" +
                (type === 2 && mode !== 3
                  ? btn("Undo", "travel(false)") + btn("Redo", "travel(true)")
                  : "") +
                btn("Draw", "draw()") +
                btn("Resign", "resign()")),
      );
  }
  if (!prep && !rev) panel += "</details>";
  panel += row(
    ([0, 2, 3, 4].includes(mode)
      ? btn("Combinations", 'modal("Field guide",book())')
      : "") +
      btn("Menu", "leave()") +
      (type === 4 && channel?.readyState !== "open"
        ? btn("Reconnect", "network(true)", "primary")
        : ""),
  );
  if (S.hints && !over && !prep && !rev)
    panel +=
      "<p>" +
      (mode <= 1
        ? type === 0 && g.t === -1
          ? "The computer is thinking…"
          : sel < 0
            ? "Tap a piece to see where it can move."
            : "Tap a dot to move or a ring to capture."
        : help[mode]) +
      "</p>";
  if (type === 4 && phase === "play" && channel?.readyState === "open")
    panel +=
      row(
        ["Good luck!", "Nice move!", "Good game!"]
          .map((v, i) => btn(v, "send({chat:" + i + "})"))
          .join(""),
      ) + "<small id=message></small>";
  if (mode === 4) panel += "Seed " + rule.seed;
  if (type === 0 && mode !== 3) panel += "<br>Opponent ≈ " + target + " Elo";
  if (over && !training)
    panel += btn(
      "Play again",
      type === 4 ? "rematch()" : "start(mode,type)",
      "primary",
    );
  if (over && timeline.length && mode !== 3 && !training && !declinedReview)
    panel +=
      "<div id=askReview><h3>Check your moves?</h3>" +
      row(
        btn("Review game", "review()", "learn") +
          btn(
            "No thanks",
            "declinedReview=true;document.getElementById('askReview').remove()",
          ),
      ) +
      "</div>";
  if (training)
    panel = over
      ? "<h2>" +
        over +
        "</h2><div id=status></div>" +
        btn("Play Fusion", "quick()", "primary") +
        btn("Menu", "home()")
      : trainingPanel();
  main.innerHTML =
    "<div class=arena><div id=board>" +
    html +
    "</div><aside>" +
    panel +
    "</aside></div>";
  bindBoard();
  statusText();
  if ($("#log")) $("#log").scrollTop = 99999;
}
function bindBoard() {
  let board = $("#board"),
    down;
  board.onpointerdown = (e) => {
    down = e.target.closest("button")?.dataset.i;
  };
  board.onkeydown = (e) => {
    let i = +e.target.dataset.i,
      dx = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -8, ArrowDown: 8 }[e.key];
    if (dx) {
      e.preventDefault();
      $("#c" + (i + (flipped ? -dx : dx)))?.focus();
    }
  };
  board.onpointerup = (e) => {
    let j = document.elementFromPoint(e.clientX, e.clientY)?.closest(".cell")
      ?.dataset.i;
    if (j != null && down != null && j !== down && !td && !editing) {
      if (sel !== +down) tap(+down);
      tap(+j);
      down = null;
    }
  };
  board.onclick = (e) => {
    let i = e.target.closest("button")?.dataset.i;
    if (i != null && (e.detail === 0 || down != null)) {
      tap(+i);
      if (e.detail === 0) $("#c" + i)?.focus();
    }
    down = null;
  };
}
function statusText() {
  if (!$("#status") || td) return;
  let time = (n) =>
    Math.floor(n / 60) + ":" + String(Math.floor(n % 60)).padStart(2, "0");
  $("#status").textContent =
    over ||
    (phase === "prep"
      ? color(side) +
        " · " +
        (untimed ? "" : Math.ceil(remaining) + "s · ") +
        (3 - prepLog.filter((x) => !x[2]).length) +
        " fusions left"
      : phase === "reveal"
        ? "Armies revealed"
        : editing
          ? "Editing"
          : g.rt
            ? "Capture the king"
            : color(g.t) +
              (check(g, g.t) ? " in check" : " to move") +
              (g.dynamic ? " · " + g.f[+(g.t < 0)] + " fusions" : "") +
              (rule.minutes ? " · " + clocks.map(time).join(" / ") : ""));
  if (g.rt)
    for (let e of document.querySelectorAll(".cell em"))
      e.style.width =
        Math.min(
          100,
          Math.max(0, (g.cool[e.parentNode.dataset.i] - nowGame()) / 20 || 0),
        ) + "%";
}
setInterval(() => {
  if (
    !["prep", "play"].includes(phase) ||
    editing ||
    (type === 4 && channel?.readyState !== "open")
  )
    return;
  let n = Date.now(),
    dt = (n - tick) / 1000;
  tick = n;
  if (phase === "prep") {
    if (untimed) return;
    remaining -= dt;
    if (remaining <= 0) return ready();
  } else if (g.rt) {
    if (sel >= 0) {
      let a = available(sg(g.b[sel]));
      if (a.length !== legal.length) {
        legal = a;
        render();
      }
    }
    if (!bot) think();
  } else if (rule.minutes) {
    let k = +(g.t < 0);
    clocks[k] -= dt;
    if (clocks[k] <= 0 && (type !== 4 || host)) {
      if (type === 4) send({ timeout: g.t });
      return finish(-g.t, "Time");
    }
  }
  statusText();
}, 120);
let botTimer,
  sfUsed = false;
function fen() {
  let a = "";
  g.b.forEach((p, i) => {
    if (i && i % 8 === 0) a += "/";
    a += p ? (p > 0 ? " PNBRQK" : " pnbrqk")[abs(p)] : "1";
  });
  return (
    a.replace(/1+/g, (s) => s.length) +
    " " +
    (g.t > 0 ? "w" : "b") +
    " " +
    ([63, 56, 7, 0]
      .map((k, i) => (g.r.includes(k) ? "KQkq"[i] : ""))
      .join("") || "-") +
    " " +
    (g.e < 0 ? "-" : sq(g.e)) +
    " " +
    g.h +
    " " +
    (1 + (historyLog.length >> 1))
  );
}
function workerURL(src, type = "text/javascript") {
  return URL.createObjectURL(new Blob([src], { type }));
}
let fishURL, variantURL;
function think(hint = false) {
  if (bot || phase !== "play" || editing) return;
  let t = g.rt ? (type === 3 ? (historyLog.length % 2 ? -1 : 1) : -1) : g.t;
  if (!hint && own(t)) return;
  let options = available(t);
  if (!options.length) return;
  let id = historyLog.length,
    level = hint ? 2400 : target,
    ms = Math.round(50 + level / 7);
  if (mode === 1 && !fishURL)
    fishURL =
      workerURL(
        "self.fetch=async()=>new Response(Uint8Array.from(atob('" +
          fishWasm +
          "'),c=>c.charCodeAt(0)),{headers:{'Content-Type':'application/wasm'}});\n" +
          atob(fishJS),
      ) + "#stockfish.wasm";
  variantURL ??= workerURL(atob(engine));
  let w = (bot = new Worker(mode === 1 ? fishURL : variantURL));
  function done(m) {
    if (bot !== w) return;
    clearTimeout(botTimer);
    w.terminate();
    if (
      !hint &&
      Math.random() < 0.96 * Math.pow(Math.max(0, 1 - level / 1900), 2)
    )
      m = options[Math.floor(Math.random() * options.length)];
    botTimer = setTimeout(
      () => {
        if (bot !== w) return;
        bot = null;
        if (phase !== "play" || editing) return;
        if (id !== historyLog.length) return think();
        if (hint) {
          advice = "Try " + sq(m[0]) + " → " + sq(m[1]);
          sel = m[0];
          legal = options;
          render();
        } else submit(m);
      },
      hint ? 0 : g.rt ? Math.max(110, 810 - level * 0.3) : 370,
    );
  }
  botTimer = setTimeout(() => done(options[0]), 4000);
  w.onerror = (e) => {
    console.error(e.message);
    done(options[0]);
  };
  if (mode === 1) {
    w.onmessage = (e) => {
      if (String(e.data).startsWith("bestmove ")) {
        let u = e.data.split(" ")[1];
        sfUsed = true;
        done(
          options.find(
            ([i, j, z]) => sq(i) + sq(j) + (z ? "  nbrq"[z] : "") === u,
          ) || options[0],
        );
      }
    };
    for (let msg of [
      "uci",
      "setoption name Skill Level value " +
        Math.min(20, Math.floor(level / 120)),
      "position fen " + fen(),
      "go movetime " + ms,
    ])
      w.postMessage(msg);
  } else {
    w.onmessage = (e) => done(e.data);
    w.postMessage([{ ...g, t }, ms, options]);
  }
}
function rank(r) {
  return [
    "Beginner",
    "Apprentice",
    "Challenger",
    "Strategist",
    "Expert",
    "Master",
    "Grandmaster",
    "Ultimate",
  ][[300, 600, 1000, 1400, 1800, 2200, 2500, Infinity].findIndex((n) => r < n)];
}

function puzzle(n) {
  start(1, 2);
  g.b.fill(0);
  g.b[4] = -6;
  g.b[60] = 6;
  if (n === 0) {
    g.b.fill(0);
    g.b[7] = -6;
    g.b[21] = 6;
    g.b[22] = 5;
  }
  if (n === 1) g.b[63] = 4;
  if (n === 2) {
    g.b[27] = -1;
    g.b[28] = 1;
    g.e = 19;
  }
  if (n === 3) g.b[8] = 1;
  if (n === 4) {
    mode = 2;
    g.b[42] = 7;
  }
  coach = [
    "Mate in one. Move the queen from g6 to g7.",
    "Move e1 to g1. Watch the rook move to f1.",
    "Black just played d7–d5. Move e5 to d6 to capture.",
    "Move a7 to a8 and choose a new piece.",
    "Jump c3 to d5 like a knight, or slide to f6 like a bishop.",
  ][n];
  refresh();
}
;
// Local identities. Owner proof is pinned to the private encrypted file.
let identity = "",
  slot = "uc01",
  owner = false;
const ownerDigest =
  "21ac5fe3bc32b1522f525bbb7da8d3e3ff52e33bd27499e11ff84f40891b2662";
const hex = (b) =>
  Array.from(new Uint8Array(b), (v) => v.toString(16).padStart(2, "0")).join(
    "",
  );
async function passwordBytes(pass, salt) {
  const source = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(pass),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  return crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: 600000, hash: "SHA-256" },
    source,
    256,
  );
}
function accounts() {
  if (phase !== "home") return;
  if (identity)
    return modal(
      "Account",
      banner() +
        "<p>Progress stays in this browser.</p>" +
        btn("Sign out", "switchProfile('')"),
    );
  modal(
    "Account",
    '<p>New accounts start with a copy of your guest progress on this device. Sign in again after reopening the game.</p><form id=login><label>Username<input id=loginName autocomplete=username maxlength=20 required></label><label>Password<input type=password id=loginPassword autocomplete=current-password maxlength=128 required></label><details id=ownerPanel><summary>Owner file</summary>First Shindo sign-in on this browser only.<input id=keyfile type=file accept=".ucowner"></details><p id=loginNote role=status></p><button class=primary>Sign in</button> <button value=create>Create account</button></form>',
  );
  $("#loginName").oninput = (e) => {
    $("#ownerPanel").open =
      e.target.value.trim().toLowerCase() === "shindo" &&
      !localStorage.getItem("uc.owner");
  };
  $("#login").onsubmit = (e) => {
    e.preventDefault();
    authenticate(e.submitter?.value === "create");
  };
}
async function authenticate(create) {
  const note = $("#loginNote"),
    form = $("#login"),
    name = $("#loginName").value.trim(),
    id = name.toLowerCase(),
    pass = $("#loginPassword").value,
    authKey = "uc.auth." + id;
  if (!/^[a-z0-9_]{3,20}$/i.test(name) || pass.length < 8) {
    note.textContent =
      "Use 3–20 letters, digits or underscores and at least 8 password characters.";
    return;
  }
  if (!crypto.subtle) {
    note.textContent = "Open the HTTPS site to sign in.";
    return;
  }
  if (form.dataset.busy) return;
  form.dataset.busy = "1";
  note.textContent = "Checking…";
  try {
    let display = name;
    if (id === "shindo") {
      if (create) throw Error("That name is reserved. Use Sign in.");
      const file = $("#keyfile").files[0];
      if (file && file.size > 2048)
        throw Error("Choose the original owner file.");
      const data = file
        ? new Uint8Array(await file.arrayBuffer())
        : Uint8Array.from(atob(localStorage.getItem("uc.owner") || ""), (x) =>
            x.charCodeAt(0),
          );
      if (hex(await crypto.subtle.digest("SHA-256", data)) !== ownerDigest)
        throw Error("Choose your private .ucowner file.");
      const key = await crypto.subtle.importKey(
        "raw",
        await passwordBytes(pass, data.slice(0, 16)),
        "AES-GCM",
        false,
        ["decrypt"],
      );
      const decrypted = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: data.slice(16, 28) },
        key,
        data.slice(28),
      );
      const proof = JSON.parse(new TextDecoder().decode(decrypted));
      if (proof.name !== "Shindo" || proof.password !== pass) throw 0;
      display = proof.name;
      localStorage.setItem("uc.owner", btoa(String.fromCharCode(...data)));
    } else {
      let record = JSON.parse(localStorage.getItem(authKey) || "null");
      if (create && record)
        throw Error("That username is taken on this browser.");
      if (!record && !create)
        throw Error("No account with this name on this device.");
      let salt = record
        ? Uint8Array.from(record.salt)
        : crypto.getRandomValues(new Uint8Array(16));
      const digest = hex(await passwordBytes(pass, salt));
      if (create) {
        if (localStorage.getItem(authKey)) throw Error("Name already in use.");
        localStorage.setItem(
          authKey,
          JSON.stringify({ name, salt: [...salt], digest }),
        );
      } else {
        if (record.digest !== digest) throw 0;
        display = record.name;
      }
    }
    if (form.isConnected && dialog.open) {
      form.reset();
      switchProfile(display, create);
    }
  } catch (e) {
    note.textContent =
      e?.constructor === Error
        ? e.message
        : "Sign-in failed. Check the password and file.";
  } finally {
    delete form.dataset.busy;
  }
}
function switchProfile(name, copy = false) {
  save();
  identity = name;
  owner = name === "Shindo";
  slot = name ? "uc.save." + name.toLowerCase() : "uc01";
  const fresh = {
    xp: 0,
    history: [],
    ratings: {},
    scenes: [],
    stars: {},
    presets: [],
    best: 0,
  };
  D = {
    ...fresh,
    ...(copy
      ? structuredClone(D)
      : JSON.parse(localStorage.getItem(slot) || "{}")),
  };
  S = D.settings = { ...defaults, ...D.settings };
  if (name) S.name = name;
  if (owner && !D.banner) D.banner = "Crown";
  save();
  home();
}
const banners = {
  Dusk: [0, "#583866", "#ffd993"],
  Lagoon: [0, "#14506b", "#91fff1"],
  Ember: [50, "#813347", "#ffd887"],
  Grove: [150, "#154e40", "#d9f896"],
  Aurora: [300, "#352d82", "#f0b9ff"],
  Crown: [Infinity, "#4e255b", "#ffd35b"],
};
const allowedBanner = (k) =>
  Object.hasOwn(banners, k) && (owner || D.xp >= banners[k][0]);
function banner() {
  let k = allowedBanner(D.banner) ? D.banner : "Dusk",
    [, bg, fg] = banners[k],
    icon = owner ? 20 : [1, 2, 3, 4, 5, 6].includes(D.emblem) ? D.emblem : 2;
  return (
    '<div class=flag style="--cloth:' +
    bg +
    ";--trim:" +
    fg +
    '">' +
    pic(icon) +
    "<div>" +
    esc(identity || S.name) +
    (owner ? " ◆ Owner" : "") +
    "<span class=sub>Level " +
    (1 + Math.floor(D.xp / 100)) +
    " · " +
    (D.xp % 100) +
    ' / 100 XP</span><progress max=100 value="' +
    (D.xp % 100) +
    '"></progress></div></div>'
  );
}
function tailor() {
  modal(
    "Player banner",
    banner() +
      row(
        Object.keys(banners)
          .filter((k) => k !== "Crown" || owner)
          .map((k) =>
            allowedBanner(k)
              ? btn(
                  k,
                  "D.banner='" + k + "';customize()",
                  D.banner === k ? "active" : "",
                )
              : "<small>" + k + " · " + banners[k][0] + " XP</small>",
          )
          .join(""),
      ) +
      (owner
        ? ""
        : "<h3>Emblem</h3>" +
          row(
            [1, 2, 3, 4, 5, 6]
              .map((p) => btn(names[p], "D.emblem=" + p + ";customize()"))
              .join(""),
          )),
  );
}
function customize() {
  save();
  home();
  tailor();
}
function dateKey() {
  return new Date().toISOString().slice(0, 10);
}
function awardMatch(result) {
  const day = dateKey();
  if (D.day !== day) {
    D.day = day;
    D.daily = {};
  }
  D.daily ??= {};
  D.streak = result === "Win" ? (Number(D.streak) || 0) + 1 : 0;
  D.record = Math.max(Number(D.record) || 0, D.streak);
  let earned =
    historyLog.length >= 2 || result === "Win"
      ? result === "Win"
        ? 40
        : 15
      : 0;
  if (historyLog.length >= 6 && !D.daily.play) {
    D.daily.play = true;
    earned += 25;
  }
  if (result === "Win" && historyLog.length >= 6 && !D.daily.win) {
    D.daily.win = true;
    earned += 40;
  }
  if (
    mode === 0 &&
    historyLog.length >= 6 &&
    prepLog.some((x) => !x[2]) &&
    !D.daily.fuse
  ) {
    D.daily.fuse = true;
    earned += 20;
  }
  D.xp += earned;
  return earned;
}
function missions() {
  const today = D.day === dateKey() ? D.daily || {} : {};
  return (
    "<h3>Today · extra XP</h3>" +
    [
      ["play", "Finish a match", 25],
      ["fuse", "Finish with a fused army", 20],
      ["win", "Win a match", 40],
    ]
      .map(([id, label, n]) => (today[id] ? "◆ " : "◇ ") + label + " +" + n)
      .join("<br>") +
    "<p>At least six moves per game. Resets at midnight UTC.</p>Win streak " +
    (Number(D.streak) || 0) +
    " · Best " +
    (Number(D.record) || 0)
  );
}
;
const crowns = [
  "0 2 4 6 8 10 10 10 10 8 6 4 6 8",
  "0 12 12 12 10 10 10 10 12 10 6 8 10 10",
  "0 0 0 4 8 10 10 10 10 8 6 6 8 8",
  "0 0 4 8 12 14 14 14 12 12 8 6 6 10",
  "0 4 8 10 12 14 14 14 12 10 4 4 6 8",
  "0 0 16 16 16 16 16 16 16 14 12 12 12 14",
  "0 0 2 6 10 12 12 12 12 10 6 4 4 6",
  "0 2 8 2 6 10 10 10 10 8 4 4 6 10",
  "0 6 8 12 14 14 14 14 12 10 8 8 6 8",
  "0 0 12 10 8 10 10 10 10 12 8 6 6 10",
  "0 2 14 12 14 12 12 12 14 12 8 4 6 10",
  "0 8 12 14 10 12 12 12 12 10 4 6 10 12",
  "0 10 14 16 16 16 16 16 16 14 10 12 14 14",
  "0 4 16 16 14 16 16 16 16 12 10 6 8 12",
];
function crest(k, rect, face, edge, shade, gem) {
  if ([8, 12, 16, 17, 20].includes(k))
    for (let x of [6, 12]) rect(x, 1, 2, k === 20 ? 4 : 3, edge);
  if ([7, 10, 13].includes(k))
    for (let d of [-1, 1])
      for (let n = 0; n < 4; n++) {
        let x = 9 + d * (5 + n),
          y = (k === 13 ? 5 : 3) + n;
        rect(x, y, 2, 5, edge);
        rect(x, y + 1, 2, 2, gem);
      }
  if ([11, 18].includes(k)) {
    rect(6, 2, 8, 2, edge);
    rect(9, 1, 2, 3, gem);
  }
  if ([9, 15, 19].includes(k))
    for (let d of [-1, 1]) {
      let x = 9 + d * (k === 19 ? 8 : 6);
      rect(x, 6, 3, 7, edge);
      rect(x + 1, 7, 1, 4, shade);
    }
  if (k === 14) {
    rect(6, 2, 8, 1, gem);
    rect(9, 0, 2, 5, gem);
  }
  if (k === 20) {
    rect(8, 0, 4, 3, gem);
    rect(2, 11, 16, 2, shade);
  }
}
function shake(strength = 3) {
  if (!S.shake || S.motion || !$("#board")) return;
  $("#board").animate(
    [0, 1, -1, 0.6, -0.4, 0].map((n, i) => ({
      transform:
        "translate(" +
        n * strength +
        "px," +
        Math.sin((i * Math.PI) / 2) * n * strength +
        "px)",
    })),
    230,
  );
}
function fusionScene(a, b, j) {
  const dest = $("#c" + j),
    newPiece = fuse(a, b);
  if (!dest || !newPiece || S.motion || !S.animation) return;
  const board = $("#board"),
    fx = document.createElement("div");
  fx.className = "fusionFX";
  fx.setAttribute("aria-hidden", "true");
  fx.innerHTML =
    pic(a) +
    pic(b) +
    pic(newPiece) +
    "<strong>" +
    names[abs(newPiece)] +
    "</strong>";
  board.append(fx);
  let ms = Math.min(1250, Math.max(600, S.animation * 5));
  for (let i = 0; i < 2; i++)
    fx.children[i].animate(
      [
        { transform: "translateX(" + (i ? 140 : -140) + "%)" },
        { transform: "translateX(0) scale(.6)", opacity: 1 },
        { opacity: 0 },
      ],
      { duration: ms * 0.5, fill: "forwards" },
    );
  fx.children[2].animate(
    [
      { opacity: 0, transform: "scale(.2)" },
      { opacity: 1, transform: "scale(1.35)", filter: "brightness(3)" },
      { opacity: 1, transform: "scale(1)" },
    ],
    { delay: ms * 0.4, duration: ms * 0.35, fill: "both" },
  );
  fx.animate(
    [
      { opacity: 0 },
      { opacity: 1, offset: 0.14 },
      { opacity: 1, offset: 0.8 },
      { opacity: 0 },
    ],
    ms,
  ).onfinish = () => fx.remove();
  setTimeout(() => {
    if (fx.isConnected) {
      tone(990);
      shake();
    }
  }, ms * 0.44);
}
function finale(w, why) {
  let result = w === 0 ? 0 : w === side ? 1 : -1;
  if (type === 1 || type === 2 || type === 3) result = w ? 1 : 0;
  fanfare(result);
  if (why !== "Checkmate" || S.motion || !S.animation) return;
  let board = $("#board"),
    king = $("#c" + g.b.indexOf(-6 * w) + " img");
  king?.animate(
    [
      { transform: "rotate(0)" },
      { transform: "rotate(-12deg)" },
      { transform: "rotate(80deg)", opacity: 0.4 },
    ],
    { duration: 850, fill: "forwards" },
  );
  shake(5);
  let fx = document.createElement("div");
  fx.className = "fusionFX";
  fx.innerHTML =
    pic(w * 6) + "<strong>CHECKMATE · " + color(w) + " wins</strong>";
  board.append(fx);
  fx.animate(
    [
      { opacity: 0, transform: "scale(.75)" },
      { opacity: 1, transform: "scale(1.04)", offset: 0.32 },
      { opacity: 1, transform: "scale(1)", offset: 0.82 },
      { opacity: 0 },
    ],
    1900,
  ).onfinish = () => fx.remove();
}
const tunes = [
  [196, 0, 7, 12, 10, 3, 7, 14, 12],
  [220, 0, 4, 7, 11, 12, 7, 4, 2],
  [165, 0, 7, 3, 10, 5, 12, 7, 15],
  [247, 0, 7, 12, 14, 16, 14, 12, 7],
  [185, 0, 3, 10, 7, 12, 15, 14, 5],
  [196, 0, 12, 7, 0, 3, 10, 5, 7],
  [147, 0, 0, 7, 3, 5, 7, 10, 7],
  [196, 0, 7, 12, 11, 3, 7, 10, 2],
];
let refrain = 0,
  beatAt = 0;
function fanfare(result) {
  const line =
    result === 1
      ? [392, 494, 587, 784, 988, 1175, 1568]
      : result < 0
        ? [392, 370, 330, 294, 247, 196, 147]
        : [294, 370, 440, 587];
  const stamp = (refrain = Date.now() + 1800);
  line.forEach((f, i) =>
    setTimeout(() => {
      if (refrain === stamp && !document.hidden) {
        tone(f, S.effects, 0.56);
        tone(f / 2, S.effects * 0.4, 0.75);
      }
    }, i * 148),
  );
}
function musicTick() {
  if (!S.music || document.hidden || Date.now() < Math.max(beatAt, refrain))
    return;
  let track = td ? 6 : ["prep", "reveal", "play"].includes(phase) ? mode : 7;
  let [base, ...melody] = tunes[track],
    step = beat++ % 16;
  beatAt = Date.now() + [270, 345, 225, 400, 295, 155, 200, 340][track];
  let root = base * 2 ** ([0, -5, -2, -7][Math.floor(step / 4)] / 12);
  if (step % 4 === 0) {
    tone(root / 2, S.tune * 0.75, 1.35);
    tone(root * 1.5, S.tune * 0.32, 1.2);
  }
  tone(root * 2 ** (melody[step % 8] / 12), S.tune, 0.55);
  if (step % 2 === 1) tone(root * 2, S.tune * 0.24, 0.22);
}
function weather(box, t, r) {
  const scene = td ? 6 : ["play", "prep", "reveal"].includes(phase) ? mode : 7;
  let tint = [
    "#59145422",
    "#154e8370",
    "#b126223d",
    "#21634c77",
    "#54238555",
    "#19134c99",
    "#78341155",
    "#12132500",
  ][scene];
  box(0, 0, 480, 270, tint);
  if (scene === 1 || scene === 5)
    for (let i = 0; i < 65; i++)
      box(
        (r(480) + t * 10) % 480,
        (r(270) + t * (scene === 5 ? 88 : 16)) % 270,
        1,
        scene === 5 ? 8 : 2,
        "#bcefff99",
      );
  else if (scene === 3 || scene === 4)
    for (let i = 0; i < 30; i++)
      box(
        (r(480) + t * 6) % 480,
        r(220) + Math.sin(i + t) * 10,
        3,
        2,
        "#d0ff96",
      );
  else
    for (let i = 0; i < 48; i++)
      box(
        r(480) + Math.cos(t + i) * 5,
        270 - ((r(130) + t * 14) % 140),
        1,
        2,
        "#ffc77b",
      );
  for (let i = 0; i < 3; i++) {
    let x = (t * 9 + 60 + i * 11) % 490,
      y = 61 + Math.sin(t + i) * 3 + i * 5;
    box(x, y, 2, 1, "#261e46");
    for (let d of [-1, 1])
      box(x + d * 2, y + Math.sin(t * 5 + i) * 2, 2, 1, "#261e46");
  }
}
;
let declinedReview = false,
  timeline = [],
  analyst,
  analysisURL,
  reviewIndex = 0,
  reports = [];
function stopReview() {
  analyst?.terminate();
  analyst = null;
}
dialog.addEventListener("close", () => {
  if (!dialog.open) stopReview();
});
function review() {
  stopReview();
  reviewIndex = 0;
  reports = [];
  modal(
    "Move review",
    "<div id=report></div>" +
      row(
        btn("Previous", "stepReview(-1)") +
          btn("Next", "stepReview(1)") +
          btn("Next mistake", "stepReview(0)"),
      ) +
      "<p class=sub>Quick estimate using material and the opponent’s best immediate reply. A deeper search may disagree.</p>",
  );
  analysisURL ??= workerURL(
    atob(engine) +
      "\n" +
      analyzeGame.toString() +
      "\nonmessage=e=>analyzeGame(e.data)",
  );
  let w = (analyst = new Worker(analysisURL));
  w.onmessage = ({ data }) => {
    if (w !== analyst) return;
    reports.push(data);
    paintReview();
    if (reports.length === timeline.length) stopReview();
  };
  w.postMessage(timeline);
  paintReview();
}
function analyzeGame(items) {
  for (let { position: b, move: m } of items) {
    const t = b.t;
    function grade(x) {
      let pos = apply(b, x),
        replies = moves(pos);
      if (!replies.length) return check(pos, -t) ? 10000 : 0;
      if (dead(pos)) return 0;
      let worst = Infinity;
      for (let r of replies) {
        let after = apply(pos, r),
          value = t * score(after);
        if (check(after, t) && !moves(after).length) value = -10000;
        worst = Math.min(worst, value);
      }
      return worst;
    }
    const list = moves(b);
    let best = m,
      high = -Infinity,
      actual = grade(m);
    for (let x of list) {
      let v = grade(x);
      if (v > high) {
        high = v;
        best = x;
      }
    }
    let loss = Math.max(0, high - actual);
    postMessage({
      best,
      loss,
      label:
        actual === 10000
          ? "Checkmate"
          : loss < 0.08
            ? "Best"
            : loss < 0.65
              ? "Good"
              : loss < 1.8
                ? "Inaccuracy"
                : loss < 3.5
                  ? "Mistake"
                  : "Blunder",
    });
  }
}
function stepReview(d) {
  if (d)
    reviewIndex = Math.max(0, Math.min(timeline.length - 1, reviewIndex + d));
  else {
    const i = reports.findIndex((r, i) => i > reviewIndex && r.loss >= 1.8);
    if (i < 0) {
      $("#reviewNote").textContent =
        reports.length === timeline.length
          ? "No more mistakes found."
          : "Still reviewing later moves.";
      return;
    }
    reviewIndex = i;
  }
  paintReview();
}
function moveLabel([i, j, z]) {
  return (
    sq(i) + (z === -1 ? " + " : " → ") + sq(j) + (z > 0 ? " = " + names[z] : "")
  );
}
function paintReview() {
  if (!$("#report")) return;
  const { position: b, move: m } = timeline[reviewIndex],
    r = reports[reviewIndex];
  $("#report").innerHTML =
    "<small>Move " +
    (reviewIndex + 1) +
    " / " +
    timeline.length +
    " · " +
    color(b.t) +
    " · " +
    reports.length +
    " checked</small><h3>" +
    moveLabel(m) +
    " · " +
    (r ? r.label : "Checking…") +
    "</h3><div class=diagram>" +
    b.b
      .map(
        (p, i) =>
          '<div class="' +
          (m.slice(0, 2).includes(i)
            ? "played"
            : r?.best.slice(0, 2).includes(i)
              ? "better"
              : "") +
          '" style="background:' +
          ((X(i) + Y(i)) % 2 ? "#af796c" : "#f0cf96") +
          '">' +
          (p ? pic(p) : "") +
          "</div>",
      )
      .join("") +
    "</div><p id=reviewNote>" +
    (r
      ? r.loss < 0.08
        ? "Your move tied the top result."
        : "Consider " +
          moveLabel(r.best) +
          (r.loss > 1000
            ? " · Checkmate threat"
            : " · about " + r.loss.toFixed(1) + " pawns better")
      : "Evaluating this position…") +
    "</p>";
}
;
let pc,
  channel,
  host,
  offset = 0,
  socket,
  reconnecting = false,
  remoteArmy,
  locked = false,
  sentBegin = false,
  remoteBegin = false,
  seq = 0,
  packets = [],
  room = "",
  latency = 0;
function networkFields() {
  return (
    field("signal", "Signal WS URL") +
    field("stun", "STUN URL") +
    field("turn", "TURN URL") +
    field("user", "TURN user") +
    "<label>TURN password<input id=secret type=password></label>"
  );
}
function disconnect() {
  closeLobby();
  offset = 0;
  reconnecting = false;
  room = "";
}
function netNote(s) {
  if ($("#net")) $("#net").textContent = s;
}
async function signal(h) {
  try {
    if (!/^wss?:\/\//.test(S.signal)) throw Error("Set a signaling URL first.");
    room = h ? crypto.randomUUID().replaceAll("-", "") : $("#wsroom").value;
    if (!/^[a-z0-9]{8,64}$/i.test(room)) throw Error("Invalid room");
    $("#wsroom").value = room;
    closeLobby();
    let ws = (socket = new WebSocket(S.signal));
    ws.onopen = () => {
      socket = ws;
      ws.send(JSON.stringify({ room }));
      if (h) {
        $("#exchange").value =
          location.href.split("#")[0] +
          "#join=" +
          room +
          "&server=" +
          encodeURIComponent(S.signal);
        netNote("Send this invite link or room code. Waiting for guest…");
      }
    };
    ws.onmessage = (e) => {
      if (e.data === "ready" && h) connect(true, true);
      else if (e.data !== "ready")
        h ? applyAnswer(e.data) : connect(false, true, e.data);
    };
    ws.onerror = () => netNote("Signal unavailable. Use manual exchange.");
  } catch (e) {
    netNote(e.message);
  }
}
function decodePeer(s, t) {
  if (s.length > 100000) throw Error("Code too long");
  let d = JSON.parse(atob(s));
  if (d.type !== t || typeof d.sdp !== "string") throw Error("Wrong code");
  return d;
}
async function applyAnswer(s = $("#exchange").value) {
  try {
    await pc.setRemoteDescription(decodePeer(s, "answer"));
    netNote("Connecting…");
  } catch (e) {
    netNote(e.message);
  }
}
async function connect(h, auto = false, code = $("#exchange").value) {
  try {
    if (reconnecting && h !== host) throw Error("Reuse the original host");
    if (!auto) closeLobby();
    if (channel) channel.onclose = null;
    pc?.close();
    host = h;
    netNote("Collecting routes…");
    let iceServers = [];
    if (S.stun) iceServers.push({ urls: S.stun });
    if (S.turn)
      iceServers.push({
        urls: S.turn,
        username: S.user,
        credential: $("#secret").value,
      });
    let c = (pc = new RTCPeerConnection({ iceServers }));
    if (h) wire(c.createDataChannel("chess", { ordered: true }));
    else {
      c.ondatachannel = (e) => wire(e.channel);
      await c.setRemoteDescription(decodePeer(code, "offer"));
    }
    await c.setLocalDescription(
      h ? await c.createOffer() : await c.createAnswer(),
    );
    await new Promise((resolve) => {
      c.onicegatheringstatechange = () => {
        if (c.iceGatheringState === "complete") resolve();
      };
      setTimeout(resolve, 4200);
    });
    if (c !== pc || !$("#exchange") || channel?.readyState === "open") return;
    if (!c.localDescription.sdp.includes("a=candidate:")) {
      netNote(
        "No available ICE routes. Check STUN or add a TURN relay and retry.",
      );
      return;
    }
    let out = btoa(JSON.stringify(c.localDescription));
    if (auto) socket.send(out);
    else $("#exchange").value = out;
    netNote(
      h
        ? "Offer ready. Paste the answer here."
        : "Answer ready. Return it to the host.",
    );
  } catch (e) {
    netNote(e.message);
  }
}
function send(o) {
  if (channel?.readyState === "open") channel.send(JSON.stringify(o));
}
function hash() {
  let h = 17;
  for (let c of JSON.stringify(g)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}
function syncError() {
  channel?.close();
  advice = "Desynchronized · reconnect to replay";
  if (g) render();
}
function wire(ch) {
  channel = ch;
  ch.onopen = () => {
    if (channel !== ch) return;
    dialog.close();
    tick = Date.now();
    if (reconnecting) {
      advice = "Reconnected";
      if (phase === "play") render();
      if (!host) send({ resume: seq, hash: hash() });
      return;
    }
    if (host) newMatch();
  };
  ch.onmessage = (e) => {
    if (channel !== ch) return;
    try {
      if (typeof e.data !== "string" || e.data.length > 32768) throw 0;
      receive(JSON.parse(e.data));
    } catch {
      syncError();
    }
  };
  ch.onclose = () => {
    if (channel !== ch) return;
    if (type === 4 && g && phase !== "home") {
      advice = "Disconnected · use Reconnect";
      if (phase === "play" || phase === "done") render();
      else if (phase !== "menu") {
        phase = "menu";
        main.innerHTML =
          "<section>Disconnected during setup. " +
          btn("New connection", "setup(4,mode)") +
          "</section>";
      }
    }
  };
}
function resetNet() {
  locked = sentBegin = remoteBegin = false;
  remoteArmy = null;
  seq = 0;
  packets = [];
}
function newMatch() {
  resetNet();
  send({ init: mode, r: ruleFromSettings(), rating: rating(mode, true).r });
  start(mode, 4);
}
function ruleFromSettings() {
  return {
    minutes: S.minutes,
    limit: S.limit,
    prep: S.prep,
    speed: S.speed,
    seed: S.seed,
  };
}
function netReady() {
  if (locked) return;
  locked = true;
  send({ army: prepLog });
  phase = "waiting";
  advice = "Waiting for opponent";
  if (remoteArmy) merge();
  else main.innerHTML = "<section>Army locked · waiting for opponent</section>";
}
function merge() {
  for (let i = 0; i < 64; i++)
    if (remoteArmy[i] * side < 0 || (i ^ (side > 0 ? 0 : 56)) < 16)
      g.b[i] = remoteArmy[i];
  advice = "";
  reveal();
}
function netBegin() {
  if (sentBegin) return;
  sentBegin = true;
  send({ begin: true });
  if (remoteBegin) battle();
  else {
    advice = "Waiting for opponent";
    render();
  }
}
function netMove(m) {
  if (channel?.readyState !== "open") return;
  if (host) authorize(m, 1);
  else send({ request: m, seq });
}
function validMove(m, t) {
  return (
    phase === "play" &&
    Array.isArray(m) &&
    m.length === 3 &&
    m.every(Number.isInteger) &&
    (g.rt || t === g.t) &&
    available(t).some((a) => String(a) === String(m))
  );
}
function authorize(m, t) {
  if (!validMove(m, t)) return;
  let packet = {
    move: m,
    n: ++seq,
    time: Date.now(),
    before: hash(),
    clocks: [...clocks],
  };
  commit(m, packet.time);
  packet.after = hash();
  packets.push(packet);
  send(packet);
}
function rematch() {
  send({ again: true });
  advice = "Rematch offered";
  render();
}
function receive(d) {
  if (!d || typeof d !== "object") throw 0;
  if (d.ping && Number.isFinite(d.ping))
    return send({
      pong: d.ping,
      time: Date.now(),
      clocks: host ? clocks : null,
    });
  if (Number.isFinite(d.pong) && Number.isFinite(d.time)) {
    latency = Date.now() - d.pong;
    if (!host) {
      offset = d.time - Date.now() + latency / 2;
      if (validClocks(d.clocks)) clocks = d.clocks;
    }
    return;
  }
  if (
    !host &&
    [0, 1, 2, 4, 5].includes(d.init) &&
    ["menu", "done"].includes(phase)
  ) {
    let r = d.r;
    if (!validRules(r)) throw 0;
    resetNet();
    peerRating = bounded(d.rating);
    send({ rating: rating(d.init, true).r });
    return start(d.init, 4, r);
  }
  if (type !== 4) return;
  if (Number.isInteger(d.chat) && d.chat >= 0 && d.chat < 3 && $("#message")) {
    $("#message").textContent =
      "Friend · " + ["Good luck!", "Nice move!", "Good game!"][d.chat];
    return;
  }
  if (d.rating && host) {
    target = bounded(d.rating);
    return;
  }
  if (host && Number.isInteger(d.resume)) {
    if (
      d.resume < 0 ||
      d.resume > seq ||
      d.hash !== (d.resume === seq ? hash() : packets[d.resume].before)
    )
      throw 0;
    for (let p of packets.slice(d.resume)) send(p);
    advice = "Reconnected";
    render();
    return;
  }
  if (d.army && ["prep", "waiting"].includes(phase) && !remoteArmy) {
    remoteArmy = army(d.army, -side);
    if (locked) merge();
    return;
  }
  if (d.begin && phase === "reveal") {
    remoteBegin = true;
    if (sentBegin) battle();
    return;
  }
  if (d.request && host && (g.rt || d.seq === seq))
    return authorize(d.request, -1);
  if (d.move && !host && d.n > seq) {
    if (
      phase !== "play" ||
      !Array.isArray(d.move) ||
      d.move.length !== 3 ||
      d.move.some((x) => !Number.isInteger(x))
    )
      throw 0;
    if (
      d.n !== seq + 1 ||
      d.before !== hash() ||
      !Number.isSafeInteger(d.time) ||
      !validClocks(d.clocks)
    )
      throw 0;
    let m = d.move,
      t = sg(g.b[m[0]]);
    if (
      !Array.isArray(m) ||
      !m.every(Number.isInteger) ||
      (!g.rt && t !== g.t) ||
      g.cool[m[0]] > d.time ||
      !moves(g, t).some((a) => String(a) === String(m))
    )
      throw 0;
    clocks = d.clocks;
    seq++;
    commit(m, d.time);
    if (hash() !== d.after) throw 0;
    return;
  }
  if (d.resign && phase === "play") finish(side, "Resignation");
  if (!host && phase === "play" && d.timeout === g.t && rule.minutes)
    finish(-g.t, "Time");
  if (d.draw && phase === "play" && confirm("Accept draw?")) {
    send({ accepted: true });
    finish(0, "Agreement");
  }
  if (d.accepted && advice === "Draw offered") finish(0, "Agreement");
  if (d.again && over && confirm("Rematch?"))
    host ? newMatch() : send({ yes: true });
  if (d.yes && host && over && advice === "Rematch offered") newMatch();
}
setInterval(() => {
  if (channel?.readyState === "open") {
    send({ ping: Date.now() });
    if ($("#ping"))
      $("#ping").textContent = color(side) + " · " + latency + " ms · #" + seq;
  }
}, 1300);
;
let broker = null,
  waitingTimer,
  roomLink = "",
  peerGeneration = 0;
function closeLobby() {
  clearTimeout(waitingTimer);
  peerGeneration++;
  if (channel) channel.onclose = null;
  channel?.close();
  channel = null;
  broker?.destroy();
  broker = null;
  pc?.close();
  pc = null;
  if (socket) {
    socket.onmessage = socket.onopen = socket.onerror = null;
    socket.close();
    socket = null;
  }
}
function network(re = false) {
  reconnecting = re;
  const canHost = !re || host,
    canJoin = !re || !host;
  modal(
    re ? "Reconnect" : "Play online",
    "<p id=net role=status>" +
      (re
        ? "Keep both game tabs open. The same host creates a fresh room."
        : "One player creates a room. The other enters the code.") +
      "</p>" +
      (canHost ? btn("Create room", "easyRoom(true)", "primary") : "") +
      "<div id=invite hidden><h3 id=pin></h3>" +
      row(
        btn("Copy code", "copyRoom(false)") +
          btn("Copy link", "copyRoom(true)"),
      ) +
      "</div>" +
      (canJoin
        ? '<label>Room code <input id=room maxlength=6 autocomplete=off autocapitalize=characters placeholder="ABC123" value="' +
          esc(/^[A-Z0-9]{6}$/.test(room) ? room : "") +
          '"></label>' +
          btn("Join room", "easyRoom(false)", "learn")
        : "<input hidden id=room>") +
      "<p class=sub>Uses PeerJS for introductions. Share codes only with a friend. Your password stays on this device.</p>" +
      '<details><summary>Other ways to connect</summary><p>Manual exchange works without a room service. Send an offer, return the answer, then apply it on the host.</p><textarea id=exchange rows=3 placeholder="Offer or answer"></textarea>' +
      row(
        (canHost ? btn("Make offer", "connect(true)") : "") +
          (canJoin ? btn("Answer offer", "connect(false)") : "") +
          btn("Copy", "copyText($('#exchange').value)") +
          (canHost ? btn("Apply answer", "applyAnswer()") : ""),
      ) +
      networkFields() +
      '<label>Private server code<input id=wsroom maxlength=64 value="' +
      esc(room) +
      '"></label>' +
      row(
        (canHost ? btn("Host on server", "signal(true)") : "") +
          (canJoin ? btn("Join on server", "signal(false)") : ""),
      ) +
      "</details>",
  );
  const node = $("#net");
  dialog.addEventListener(
    "close",
    () => {
      if (node.isConnected && channel?.readyState !== "open" && !dialog.open)
        closeLobby();
    },
    { once: true },
  );
  $("#room").onkeydown = (e) => {
    if (e.key === "Enter" && canJoin) easyRoom(false);
  };
}
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    netNote("Copied. Send it to your friend.");
  } catch {
    let t = $("#exchange");
    if (t) {
      t.parentElement.open = true;
      t.value = text;
      t.focus();
      t.select();
      netNote("Select and copy the text below.");
    }
  }
}
function copyRoom(link) {
  copyText(link ? roomLink : room);
}
function easyRoom(h) {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const id = h
    ? Array.from(
        crypto.getRandomValues(new Uint8Array(6)),
        (x) => alphabet[x % 32],
      ).join("")
    : $("#room").value.toUpperCase().trim();
  if (!/^[A-Z0-9]{6}$/.test(id))
    return netNote("Enter the six characters your friend sent.");
  if (reconnecting && host !== h) return;
  closeLobby();
  const generation = peerGeneration;
  host = h;
  room = id;
  $("#invite").hidden = true;
  netNote(h ? "Creating your room…" : "Looking for your friend…");
  const iceServers = S.stun ? [{ urls: S.stun }] : [];
  if (S.turn)
    iceServers.push({
      urls: S.turn,
      username: S.user,
      credential: $("#secret").value,
    });
  let accepted = false;
  const fail = (msg) => {
    if (generation !== peerGeneration || channel?.readyState === "open") return;
    closeLobby();
    if ($("#invite")) $("#invite").hidden = true;
    netNote(msg);
  };
  try {
    let peer = (broker = new Peer(h ? "uc02-" + room : undefined, {
      config: { iceServers },
    }));
    const timeout = () =>
      fail(
        "Couldn’t connect. Check the code, try manual exchange or configure TURN.",
      );
    waitingTimer = setTimeout(timeout, 20000);
    peer.on("error", (err) =>
      fail(
        err.type === "peer-unavailable"
          ? "Room not found. Check the code or ask for a new one."
          : err.type === "unavailable-id"
            ? "Room taken. Create another room."
            : "Room service unavailable. Try manual exchange below.",
      ),
    );
    function attach(c) {
      if (
        accepted ||
        generation !== peerGeneration ||
        (c.metadata?.protocol !== "uc02" && h)
      ) {
        c.close();
        return;
      }
      accepted = true;
      clearTimeout(waitingTimer);
      waitingTimer = setTimeout(timeout, 23000);
      netNote("Connecting your boards…");
      let adapter = {
        readyState: "connecting",
        send: (s) => c.send(s),
        close: () => c.close(),
      };
      wire(adapter);
      c.on("data", (data) => {
        if (channel === adapter) adapter.onmessage({ data });
      });
      c.on("close", () => {
        adapter.readyState = "closed";
        if (channel === adapter) adapter.onclose?.();
      });
      c.on("error", timeout);
      c.on("open", () => {
        if (generation !== peerGeneration) return c.close();
        clearTimeout(waitingTimer);
        adapter.readyState = "open";
        adapter.onopen();
      });
    }
    peer.on("connection", (c) => (h ? attach(c) : c.close()));
    peer.on("open", () => {
      if (generation !== peerGeneration) return;
      if (!h)
        return attach(
          peer.connect("uc02-" + room, {
            serialization: "raw",
            reliable: true,
            metadata: { protocol: "uc02" },
          }),
        );
      clearTimeout(waitingTimer);
      waitingTimer = setTimeout(
        () => fail("Invite expired. Create a new room."),
        300000,
      );
      roomLink =
        (location.protocol === "file:"
          ? "https://othershindo957.github.io/Ultimate-Chess/"
          : location.href.split("#")[0]) +
        "#join=" +
        room;
      $("#pin").textContent = room;
      $("#invite").hidden = false;
      netNote("Waiting for your friend. This code lasts five minutes.");
    });
  } catch {
    fail("Check your connection settings or use manual exchange.");
  }
}
function openInvite() {
  let invite = new URLSearchParams(location.hash.slice(1));
  if (!invite.has("join")) return;
  room = invite.get("join").toUpperCase();
  if (!/^[A-Z0-9]{6,64}$/.test(room)) return;
  setup(4);
  network();
  if (invite.has("server")) {
    room = invite.get("join");
    $("#wsroom").value = room;
    $("#exchange").parentElement.open = true;
    netNote(
      "Check the server address with your friend before joining. " +
        invite.get("server"),
    );
  } else netNote("Your friend invited you. Press Join room to connect.");
}
;
const lands = [
    "Amber Road",
    "Moon Harbor",
    "Pine Watch",
    "Rose Canyon",
    "Frost Gate",
    "Copper Pass",
    "Drowned Keep",
    "Night Spire",
    "Endless",
  ],
  prices = Object.assign([0, 20, 35, 40, 55, 95], { 7: 75, 8: 90, 17: 130 }),
  bosses = ["Iron Rook", "Night Rider", "Glass Bishop", "Red Queen"];
let level = 0,
  diff = 1;
function campaign() {
  stop();
  main.innerHTML =
    "<section><h2>King’s Last Stand</h2>" +
    help[6] +
    '<label>Difficulty<select onchange="diff=+this.value">' +
    [0.7, 1, 1.4]
      .map(
        (n, i) =>
          "<option value=" +
          n +
          " " +
          (n === diff ? "selected" : "") +
          ">" +
          ["Easy", "Normal", "Hard"][i] +
          "</option>",
      )
      .join("") +
    "</select></label><div class=grid>" +
    lands
      .map((s, i) => btn((D.stars[i] ? "◆ " : "") + s, "beginTD(" + i + ")"))
      .join("") +
    "</div><p>Best wave · " +
    D.best +
    "</p>" +
    btn("Back", "home()") +
    "</section>";
}
function beginTD(l) {
  stop();
  phase = "td";
  level = l;
  let path = [],
    x = 0,
    y = 0;
  function walk(a, b) {
    while (x !== a || y !== b) {
      x += sg(a - x);
      y += sg(b - y);
      path.push(x + y * 8);
    }
  }
  path.push(0);
  let a = 7 - (l % 3),
    b = l % 2,
    c = 7 - ((l >> 1) % 3);
  walk(a, 0);
  walk(a, 2);
  walk(b, 2);
  walk(b, 4);
  walk(c, 4);
  walk(c, 6);
  walk(0, 6);
  walk(0, 7);
  td = {
    path,
    coins: 135,
    hp: 15,
    wave: 0,
    units: {},
    enemies: [],
    sel: -1,
    buy: 4,
    speed: 1,
    pause: false,
    live: false,
    left: 0,
    delay: 0,
    score: 0,
    end: "",
    shots: [],
  };
  tdRender();
}
function partners() {
  let u = td.units[td.sel];
  return Object.keys(td.units)
    .map(Number)
    .filter((i) => {
      let v = td.units[i];
      return (
        i !== td.sel &&
        v.l === u.l &&
        [7, 8, 17].includes(fuse(u.p, v.p)) &&
        covers(1, i, td.sel)
      );
    });
}
function unite(i) {
  if (!partners().includes(i)) return;
  let u = td.units[td.sel];
  u.p = fuse(u.p, td.units[i].p);
  delete td.units[i];
  tone(920);
  tdRender();
}
function covers(p, i, j) {
  if (p === 7 || p === 8 || p === 17)
    return covers(2, i, j) || covers(p === 7 ? 3 : p === 8 ? 4 : 5, i, j);
  let a = abs(X(i) - X(j)),
    b = abs(Y(i) - Y(j));
  return p === 1
    ? Math.max(a, b) <= 1
    : p === 2
      ? a * b === 2
      : p === 3
        ? a === b
        : p === 4
          ? !a || !b
          : !a || !b || a === b;
}
function deploy(i) {
  let d = td;
  if (d.end || d.path.includes(i)) return;
  if (d.units[i]) d.sel = i;
  else if (d.coins >= prices[d.buy]) {
    d.coins -= prices[d.buy];
    d.units[i] = { p: d.buy, l: 1, cd: 0 };
    d.sel = i;
    tone(620);
  }
  tdRender();
}
function trade(sell) {
  let d = td,
    u = d.units[d.sel],
    price = prices[u.p];
  if (sell) {
    d.coins += Math.floor(price * u.l * 0.65);
    delete d.units[d.sel];
    d.sel = -1;
  } else if (d.coins >= price && u.l < 5) {
    u.l++;
    d.coins -= price;
  }
  tdRender();
}
function wave() {
  if (td.live || td.end) return;
  td.wave++;
  td.left = 5 + td.wave;
  td.live = true;
  td.delay = 0;
  tdRender();
}
function tdRender() {
  let d = td,
    u = d.units[d.sel],
    tiles = [
      ["#7b6857", "#edbd80"],
      ["#355478", "#91cdd6"],
      ["#386351", "#b7cd83"],
      ["#87435e", "#ee9b85"],
      ["#636192", "#bce7ff"],
    ][level % 5];
  let cells = d.path;
  main.innerHTML =
    "<div class=arena><div id=board>" +
    Array.from(
      { length: 64 },
      (_, i) =>
        '<button class="cell ' +
        (i === d.sel ? "sel" : u && covers(u.p, d.sel, i) ? "last" : "") +
        '" data-i=' +
        i +
        ' aria-label="' +
        sq(i) +
        " " +
        (cells.includes(i) ? "path" : names[d.units[i]?.p || 0]) +
        '" style="--tile:' +
        tiles[+cells.includes(i)] +
        '">' +
        (i === 56
          ? pic(6)
          : d.units[i]
            ? pic(d.units[i].p) + "<i>" + d.units[i].l + "</i>"
            : cells.includes(i)
              ? ["→", "←", "↓", "↑"][
                  [1, -1, 8, -8].indexOf(cells[cells.indexOf(i) + 1] - i)
                ]
              : "") +
        "</button>",
    ).join("") +
    '<canvas width=480 height=480 id=raid style="position:absolute;inset:0;width:100%;pointer-events:none"></canvas></div><aside><h2>' +
    lands[level] +
    "</h2><div id=status></div>" +
    (d.end
      ? "<h3>" + d.end + "</h3>" + btn("Replay", "beginTD(level)")
      : row(
          prices
            .slice(1, 6)
            .map((v, i) =>
              btn(
                names[i + 1] + " " + v,
                "td.buy=" + (i + 1) + ";td.sel=-1;tdRender()",
                d.buy === i + 1 ? "active" : "",
              ),
            )
            .join(""),
        ) +
        (u
          ? "<h3>" +
            names[u.p] +
            " · Lv " +
            u.l +
            "</h3>" +
            row(
              (u.l < 5 ? btn("Upgrade " + prices[u.p], "trade(false)") : "") +
                btn("Sell", "trade(true)") +
                partners()
                  .map((i) =>
                    btn(
                      "Fuse " + sq(i) + " · " + names[fuse(u.p, d.units[i].p)],
                      "unite(" + i + ")",
                    ),
                  )
                  .join(""),
            )
          : "") +
        "<p>" +
        (!d.live
          ? "Next · " +
            (6 + d.wave) +
            " units · " +
            ((d.wave + 1) % 4 === 0 ? bosses[bossID(d.wave + 1)] : "patrol")
          : "Wave in progress") +
        "</p>" +
        row(
          (!d.live ? btn("Start wave", "wave()", "primary") : "") +
            btn(d.pause ? "Resume" : "Pause", "td.pause=!td.pause;tdRender()") +
            btn(d.speed + "×", "td.speed=td.speed%3+1;tdRender()"),
        )) +
    "<p>Build off the road. Rooks fire down lanes, bishops cover diagonals and knights leap. Select a tower to see its range. Fuse adjacent equal-level knights with bishops, rooks or queens.</p>" +
    btn("Campaign", "campaign()") +
    "</aside></div>";
  bindBoard();
  paintTD();
}
function bossID(w) {
  return (level + Math.floor(w / 4) - 1) % 4;
}
function tdStep(dt) {
  let d = td;
  if (!d.live || d.pause || d.end) return;
  d.delay -= dt;
  if (d.left && d.delay <= 0) {
    let boss = d.left === 1 && d.wave % 4 === 0 ? bossID(d.wave) : -1,
      elite = d.left % 5 === 0,
      p = boss >= 0 ? [4, 2, 3, 5][boss] : elite ? 2 : 1;

    let hp =
      (9 + d.wave * 5 + level * 2) *
      diff *
      (boss === 0 ? 7 : boss >= 0 ? 4 : elite ? 1.6 : 1);
    d.enemies.push({
      p,
      hp,
      max: hp,
      pos: 0,
      speed: (boss === 1 ? 2.8 : elite ? 1.9 : 1.2) + d.wave * 0.05,
      boss,
    });
    d.left--;
    d.delay = 0.95;
  }
  for (let e of d.enemies) {
    e.pos +=
      dt * e.speed * (e.boss === 3 && Math.floor(e.pos) % 5 === 0 ? 2.5 : 1);
    if (e.pos >= d.path.length - 1) {
      shake(4);
      d.hp -= e.boss >= 0 ? 5 : e.p;
      e.gone = true;
    }
  }
  for (let [i, u] of Object.entries(d.units)) {
    u.cd -= dt;
    if (u.cd > 0) continue;
    let e = d.enemies
      .filter((e) => !e.gone && covers(u.p, +i, d.path[Math.floor(e.pos)]))
      .sort((a, b) => b.pos - a.pos)[0];
    if (!e) continue;
    let damage =
      ([0, 3, 12, 7, 8, 11][u.p] || { 7: 13, 8: 15, 17: 18 }[u.p]) *
      u.l *
      (e.boss === 2 && u.p === 4 ? 0.5 : 1);
    e.hp -= damage;
    u.cd = [0, 0.42, 0.5, 0.65, 0.8, 0.57][u.p] || 0.48;
    d.shots.push({ i: +i, j: d.path[Math.floor(e.pos)], damage, t: 0.24 });
    if (e.hp <= 0) {
      e.gone = true;
      d.coins += e.boss >= 0 ? 45 : 6;
      d.score += 10;
      tone(200, S.effects, 0.04);
    }
  }
  d.enemies = d.enemies.filter((e) => !e.gone);
  d.shots = d.shots.filter((s) => (s.t -= dt) > 0);
  if (d.hp <= 0) d.end = "The keep fell";
  else if (!d.left && !d.enemies.length) {
    d.live = false;
    d.coins += 24;
    D.best = Math.max(D.best, d.wave);
    D.xp += 5;
    if (d.wave === 8 && level !== 8) {
      d.end = "Victory";
      D.stars[level] = true;
      D.xp += 60;
    }
    save();
    tdRender();
  }
  if (d.end) {
    fanfare(d.hp > 0 ? 1 : -1);
    D["record" + level] = Math.max(D["record" + level] || 0, d.score);
    save();
    tdRender();
  }
}
let imageCache = {};
function paintTD() {
  let d = td,
    a = $("#raid").getContext("2d");
  a.clearRect(0, 0, 480, 480);
  a.imageSmoothingEnabled = false;
  $("#status").textContent =
    "King " +
    d.hp +
    " · " +
    d.coins +
    " gold · Wave " +
    d.wave +
    (level === 8 ? "" : "/8") +
    " · " +
    d.score +
    " pts · Best " +
    (D["record" + level] || 0);
  for (let e of d.enemies) {
    let j = Math.floor(e.pos),
      i = d.path[j],
      k = d.path[j + 1] ?? i,
      f = e.pos - j,
      x = (X(i) * (1 - f) + X(k) * f) * 60,
      y = (Y(i) * (1 - f) + Y(k) * f) * 60;
    let im = (imageCache[e.p] ??= new Image());
    if (!im.src) im.src = sprite(-e.p);
    if (im.complete) a.drawImage(im, x, y, 60, 60);
    a.fillStyle = "#321a32";
    a.fillRect(x, y, 60, 6);
    a.fillStyle = e.boss >= 0 ? "gold" : "#ed5344";
    a.fillRect(x, y, (60 * e.hp) / e.max, 6);
  }
  for (let { i, j, damage } of d.shots) {
    a.strokeStyle = "#ffec79";
    a.lineWidth = 3;
    a.beginPath();
    a.moveTo(30 + X(i) * 60, 30 + Y(i) * 60);
    a.lineTo(30 + X(j) * 60, 30 + Y(j) * 60);
    a.stroke();
    a.font = "bold 18px monospace";
    a.fillStyle = "white";
    a.fillText("-" + damage, 60 * X(j), 60 * Y(j) + 20);
  }
}
setInterval(() => {
  if (td && !td.pause && !document.hidden) {
    for (let i = 0; i < td.speed; i++) tdStep(0.04);
    paintTD();
  }
}, 40);
landscape();
home();
openInvite();
