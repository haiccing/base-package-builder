import { hook } from 'brittle'
import { contract, removeScratch } from '../contract.js'
import { isogitBackend } from '../../index.js'

contract('isomorphic-git', isogitBackend)

// Last, the scratch folders this file made, removed.
hook('its scratch folders removed', removeScratch)
