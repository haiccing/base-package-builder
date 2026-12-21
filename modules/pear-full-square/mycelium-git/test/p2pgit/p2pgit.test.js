import { hook } from 'brittle'
import { contract, removeScratch } from '../contract.js'
import { p2pgitBackend } from '../../index.js'

contract('p2p-git', p2pgitBackend)

// Last, the scratch folders this file made, removed.
hook('its scratch folders removed', removeScratch)
