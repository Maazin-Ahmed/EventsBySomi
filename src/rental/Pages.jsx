import { useEffect, useRef, useState } from 'react'
import Navigation from '../components/Navigation.jsx'
import { SiteFooter } from '../components/StorySections.jsx'
import { celebrations, rentalGroups } from '../content.js'
import { useCart } from './Cart.jsx'
import ProductImage from './ProductImage.jsx'
import { useCatalogue } from './Catalogue.jsx'
import { supabase, supabaseConfigurationError } from '../supabase.js'

const heading = <><Navigation/><p className="eyebrow eyebrow-dark">EVENTS BY SOMIA · RENTAL REQUEST</p></>
const quoteNotice = 'Your request is for a custom quotation. Our team will review your selections and contact you with personalised pricing. No payment is required at this stage.'
const localDateString = date => { const y=date.getFullYear(),m=String(date.getMonth()+1).padStart(2,'0'),d=String(date.getDate()).padStart(2,'0'); return `${y}-${m}-${d}` }
const formatUSPhone = input => { const digits=String(input).replace(/\D/g,'').slice(0,10); if(digits.length<=3) return digits ? `(${digits}` : ''; if(digits.length<=6) return `(${digits.slice(0,3)}) ${digits.slice(3)}`; return `(${digits.slice(0,3)}) ${digits.slice(3,6)}-${digits.slice(6)}` }
function ItemRows({ items, editable = false }) {
 const { setQty } = useCart()
 const { loading, error, retry } = useCatalogue()
 return <>{error && <p role="alert">{error} <button type="button" onClick={retry}>Try again</button></p>}<div className="quote-items" aria-busy={loading}>{items.map((item, index) => <article key={item.id} data-product-id={item.id}><ProductImage productId={item.id} name={item.name} compact loading={index === 0 ? 'eager' : 'lazy'}/><div><p className="eyebrow eyebrow-dark">{item.categoryName}</p><h3>{item.name}</h3>{editable ? <div className="qty-controls"><button aria-label={`Decrease ${item.name}`} onClick={() => setQty(item.id, item.quantity - 1)}>−</button><span>Quantity: {item.quantity}</span><button aria-label={`Increase ${item.name}`} onClick={() => setQty(item.id, item.quantity + 1)}>+</button><button className="remove-item" onClick={() => setQty(item.id, 0)}>Remove</button></div> : <p>Quantity: {item.quantity}</p>}</div></article>)}</div></>
}
export function CartPage() { const { items, count } = useCart(); return <><main className="rental-page">{heading}<h1>Your rental cart</h1>{items.length ? <><ItemRows items={items} editable/><div className="rental-actions"><a className="button button-outline" href="/collections">Continue browsing rentals</a><a className="button button-wine" href="/request-quote">Proceed to Request Quote ({count})</a></div></> : <div className="rental-empty"><h2>Your cart is currently empty.</h2><a className="button button-wine" href="/collections">Explore Rental Collections</a></div>}</main><SiteFooter/></> }
export function QuotePage() {
 const { items } = useCart(); const [values, setValues] = useState({ full_name: '', email: '', phone: '', event_type: '', event_date: '', delivery_address: '', event_venue: '', preferred_delivery_date: '', preferred_pickup_date: '', additional_notes: '' }); const [errors, setErrors] = useState({}); const [busy, setBusy] = useState(false); const [failure, setFailure] = useState('')
 const change = e => { const { name, value } = e.target; setValues(current => ({ ...current, [name]: name === 'phone' ? formatUSPhone(value) : value })) }
 const submit = async e => {
  e.preventDefault(); if (busy) return
  const next = {}; for (const f of ['full_name','email','phone','event_type','event_date','delivery_address','event_venue']) if (!String(values[f]).trim()) next[f] = 'This field is required.'
  const phoneDigits = values.phone.replace(/\D/g, '')
  if (values.phone && phoneDigits.length !== 10) next.phone = 'Enter all 10 digits of a US phone number.'
  if (values.email && !/^\S+@\S+\.\S+$/.test(values.email)) next.email = 'Enter a valid email address.'
  const today = localDateString(new Date())
  if (values.event_date && values.event_date < today) next.event_date = 'Event date cannot be in the past.'
  if (values.preferred_delivery_date && values.event_date && values.preferred_delivery_date > values.event_date) next.preferred_delivery_date = 'Delivery date must be on or before the event date.'
  if (values.preferred_pickup_date && values.event_date && values.preferred_pickup_date < values.event_date) next.preferred_pickup_date = 'Pickup date must be on or after the event date.'
  if (!items.length) next.items = 'Add at least one rental item.'
  setErrors(next); if (Object.keys(next).length) return
  if (!supabase) { setFailure(supabaseConfigurationError); return }
  setBusy(true); setFailure('')
  try {
   const { data, error } = await supabase.functions.invoke('submit-rental-request', { body:{ customer:{ full_name:values.full_name,email:values.email,phone:phoneDigits }, request:{ event_type:values.event_type,event_date:values.event_date,delivery_address:values.delivery_address,event_venue:values.event_venue,preferred_delivery_date:values.preferred_delivery_date || null,preferred_pickup_date:values.preferred_pickup_date || null,additional_notes:values.additional_notes,requested_items:items.map(({id,category,categoryName,name,quantity})=>({id,category,category_name:categoryName,name,quantity})) } } })
   if (error) { let detail; try { detail = await error.context?.json() } catch {} throw new Error(detail?.error || 'Your request could not be submitted. Your information has been preserved. Please try again.') }
   if (!data?.request_number) throw new Error('Your request could not be submitted. Your information has been preserved. Please try again.')
   sessionStorage.setItem('somia-request-confirmation',JSON.stringify({ ...data,customer:{...values,phone:`+1 ${formatUSPhone(phoneDigits)}`},items })); window.location.assign('/request-confirmation')
  } catch { setFailure('Your request could not be submitted. Your information has been preserved. Please try again.') } finally { setBusy(false) }
 }
 return <><main className="rental-page">{heading}<h1>Request your custom quote</h1><p className="quote-notice">{quoteNotice}</p><div className="quote-layout"><form onSubmit={submit} noValidate><fieldset><legend>Contact information</legend>{[['full_name','Full name','text'],['email','Email address','email'],['phone','Phone number','tel']].map(([name,label,type])=><label key={name}>{label}{name==='phone'?<span className="us-phone"><span aria-hidden="true">+1</span><input name={name} type={type} value={values[name]} onChange={change} autoComplete="tel-national" inputMode="numeric" placeholder="(954) 496-0556" maxLength={14}/></span>:<input name={name} type={type} value={values[name]} onChange={change} autoComplete={name}/ >}{errors[name]&&<small>{errors[name]}</small>}</label>)}</fieldset><fieldset><legend>Event information</legend><label>Event type<select name="event_type" value={values.event_type} onChange={change}><option value="">Select event type</option>{celebrations.map(x=><option key={x.slug}>{x.name}</option>)}</select>{errors.event_type&&<small>{errors.event_type}</small>}</label>{[['event_date','Event date','date'],['delivery_address','Delivery address','text'],['event_venue','Event venue / location','text'],['preferred_delivery_date','Preferred delivery date','date'],['preferred_pickup_date','Preferred pickup date','date']].map(([name,label,type])=><label key={name}>{label}<input name={name} type={type} value={values[name]} onChange={change}/>{errors[name]&&<small>{errors[name]}</small>}</label>)}<label>Additional requirements / notes<textarea name="additional_notes" value={values.additional_notes} onChange={change}/></label></fieldset>{errors.items&&<small>{errors.items}</small>}{failure&&<p role="alert">{failure}</p>}
   <div className="quote-acknowledgement">
     <input type="checkbox" id="draft-read" aria-describedby="draft-note"/>
     <div>
       <label htmlFor="draft-read">I have read and understand the <a href="/rental-agreement" target="_blank" rel="noopener">Rental Agreement</a> and <a href="/privacy-policy" target="_blank" rel="noopener">Privacy Policy</a>.</label>
       <p id="draft-note">Optional. Reviewing this draft does not accept a contract or confirm a booking.</p>
     </div>
   </div>
   <button className="button button-wine" disabled={busy||!items.length}>{busy?<><span className="submit-spinner" aria-hidden="true"/>Submitting Your Request...</>:'Review and Submit Request'}</button></form><aside><h2>Review your request</h2><ItemRows items={items} imageSize="requestImage"/><a href="/cart">Return to cart to change quantities</a><p>{quoteNotice}</p></aside></div></main><SiteFooter/></>
}
export function ConfirmationPage() { const { items, clear } = useCart(); const [info] = useState(()=>{ try{return JSON.parse(sessionStorage.getItem('somia-request-confirmation')||'null')}catch{return null} }); useEffect(()=>{ if(info) clear() },[info]); return <><main className="rental-page">{heading}<h1>Your Rental Request Has Been Received!</h1>{info ? <><p>Thank you for considering EVENTS BY SOMIA for your celebration. Our team will review your selected rentals and event requirements and contact you shortly by phone or email with personalised pricing. No payment has been made, and your rental booking is not yet confirmed.</p><div className="quote-notice">Request reference: <strong>{info.request_number}</strong><br/>Status: Received<br/>Customer: {info.customer.full_name}<br/>Phone: {info.customer.phone}<br/>Event date: {info.customer.event_date}</div><ItemRows items={info.items} imageSize="requestImage"/></> : <p>Confirmation details are not available in this browser session.</p>}<a className="button button-wine" href="/collections">Explore Rental Collections</a></main><SiteFooter/></> }
export function RentalProcess() {
 const [open,setOpen]=useState(false); const closeRef=useRef(null)
 useEffect(()=>{ if(!localStorage.getItem('somia-rental-process-seen')) setOpen(true) },[])
 useEffect(()=>{ if(!open) return; const body=document.body, oldOverflow=body.style.overflow, oldPadding=body.style.paddingRight; const gap=window.innerWidth-document.documentElement.clientWidth; body.style.overflow='hidden'; if(gap>0) body.style.paddingRight=`${gap}px`; closeRef.current?.focus(); const esc=e=>{if(e.key==='Escape') close()}; document.addEventListener('keydown',esc); return()=>{body.style.overflow=oldOverflow;body.style.paddingRight=oldPadding;document.removeEventListener('keydown',esc)} },[open])
 const close=()=>{setOpen(false);localStorage.setItem('somia-rental-process-seen','1')}
 return <><button className="process-reopen" onClick={()=>setOpen(true)}>How rental requests work</button>{open&&<div className="process-backdrop" role="presentation" onWheel={e=>e.stopPropagation()}><section className="process-modal" role="dialog" aria-modal="true" aria-labelledby="process-title" onWheel={e=>e.stopPropagation()}><button ref={closeRef} className="process-close" aria-label="Close rental process explanation" onClick={close}>×</button><p className="eyebrow eyebrow-dark">EVENTS BY SOMIA · RENTAL COLLECTIONS</p><h2 id="process-title">Planning Your Celebration?</h2><p>Browse our rental collections, select everything you need, and submit your requirements. Our team will review your request and contact you with personalised pricing.</p><ol><li><b>STEP 1 — EXPLORE & ADD</b><p>Browse our rental collections and add your required items to your cart.</p></li><li><b>STEP 2 — SUBMIT YOUR REQUEST</b><p>Review your selected products, adjust quantities and share your contact and event details.</p></li><li><b>STEP 3 — RECEIVE YOUR CUSTOM QUOTE</b><p>Our team will review your requirements and contact you by phone or email with personalised pricing.</p></li></ol><p className="quote-notice">No online payment is required. Submitting a request does not confirm a booking. Our team will contact you with custom pricing.</p><a className="button button-wine" href="#catalogue" onClick={close}>Explore Rentals</a></section></div>}</> }
