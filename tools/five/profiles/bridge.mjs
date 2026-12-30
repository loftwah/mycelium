import {appMethods} from '@fungi.computer/agar/backend'
window.profileMethod=async(method,input)=>{
 const host=await connected
 return host.capabilities.require(appMethods).call(method,JSON.stringify(input))
}

import {appStorage} from '@fungi.computer/agar/storage'
window.readerPreference=async(action,basedOn,value)=>{
 const client=(await connected).capabilities.require(appStorage)
 const key='reader-theme',scope='member'
 if(action==='read')return (await client.read(key)).member
 if(action==='reset')return client.reset({key,scope,basedOn})
 if(action==='write'&&(value==='dark'||value==='light'))return client.write({key,scope,basedOn,value})
 throw Error('Invalid reading theme')
}
