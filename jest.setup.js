require('@testing-library/jest-dom');

const { TextEncoder, TextDecoder } = require('util');
const {
  ReadableStream,
  WritableStream,
  TransformStream,
} = require('stream/web');
const { MessageChannel, MessagePort, MessageEvent } = require('worker_threads');
const { performance } = require('perf_hooks');

if (typeof globalThis.TextEncoder === 'undefined') {
  globalThis.TextEncoder = TextEncoder;
}

if (typeof globalThis.TextDecoder === 'undefined') {
  globalThis.TextDecoder = TextDecoder;
}

if (typeof globalThis.ReadableStream === 'undefined') {
  globalThis.ReadableStream = ReadableStream;
}

if (typeof globalThis.WritableStream === 'undefined') {
  globalThis.WritableStream = WritableStream;
}

if (typeof globalThis.TransformStream === 'undefined') {
  globalThis.TransformStream = TransformStream;
}

if (typeof globalThis.MessageChannel === 'undefined') {
  globalThis.MessageChannel = MessageChannel;
}

if (typeof globalThis.MessagePort === 'undefined') {
  globalThis.MessagePort = MessagePort;
}

if (typeof globalThis.MessageEvent === 'undefined') {
  globalThis.MessageEvent = MessageEvent;
}

if (typeof globalThis.performance === 'undefined') {
  globalThis.performance = performance;
}

const undici = require('undici');
const { fetch, Headers, Request, Response, FormData, File, Blob } = undici;

if (typeof globalThis.fetch === 'undefined') {
  globalThis.fetch = fetch;
}

if (typeof globalThis.Request === 'undefined') {
  globalThis.Request = Request;
}

if (typeof globalThis.Response === 'undefined') {
  globalThis.Response = Response;
}

if (typeof globalThis.Headers === 'undefined') {
  globalThis.Headers = Headers;
}

if (typeof globalThis.FormData === 'undefined') {
  globalThis.FormData = FormData;
}

if (typeof globalThis.File === 'undefined') {
  globalThis.File = File;
}

if (typeof globalThis.Blob === 'undefined') {
  globalThis.Blob = Blob;
}
