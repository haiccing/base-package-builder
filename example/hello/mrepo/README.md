# mrepo/

The example's mrepo, by layers.

`main` holds one document, `main/hello.json`; `runtime` its service state's first record (`runtime/service-state/first.json`, laid: stamped with its offset as it is laid);
then the boxes (the `haicc` plane's, `haicc/inbox` and `haicc/outbox`) and the request layers. No README inside a layer: each says what it is in its
`.layer.json`. The boxes and `request/done` are a stream's records by their variants (`avro/variants/<layer>.json`, the runtime package's
`request/stream/record`): how they are stored is their type's.
