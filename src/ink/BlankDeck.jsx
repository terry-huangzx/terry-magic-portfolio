import React, {memo} from 'react'
import {random} from './score'

// A single shuffled layer. The landing positions are independent of the
// number, order and positions of the face-up skills above it.
const rng=random(45278)
const sheets=Array.from({length:120},(_,i)=>{
  const x=rng()-.5
  const y=(rng()-.5)*(1-.38*x*x)+.052*Math.sin(x*9)
  const side=i%2?1:-1
  return {
    '--x':x, '--y':y, '--side':side,
    '--loft':(.06+.18*rng()).toFixed(3),
    '--spin':(rng()-.5)*320+'deg',
    '--pitch':(rng()-.5)*49+'deg',
    '--bank':(rng()-.5)*38+'deg',
    '--delay':(.14+.31*rng())+'s',
    '--fall':(.89+.48*rng())+'s',
    '--period':(5+rng()*6)+'s',
    '--phase':(-rng()*10)+'s'
  }
})

export const BlankDeck=memo(function BlankDeck({gather}){
  return <div className={'blank-deck'+(gather?' gathering':'')} aria-hidden="true">
    {sheets.map((style,i)=><i key={i} style={style}><span className="card-paper"/></i>)}
  </div>
})
