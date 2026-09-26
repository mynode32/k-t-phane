import { contextBridge } from 'electron'

const api = {}

contextBridge.exposeInMainWorld('api', api)

export type KutuphanemApi = typeof api
