import { hook } from 'brittle'
import { contract, removeScratch } from '../contract.js'
import { nativeBackend } from '../../index.js'

contract('native', nativeBackend)

// Last, the scratch folders this file made, removed.
hook('its scratch folders removed', removeScratch)
