import {ReconcilePair} from './ReconcilePair'
import {defineWidget} from '../../shared/reuse'
defineWidget('md-reconcile-pair',ReconcilePair,{onChange:'reconcile-change'},undefined,(_key,value)=>value)
