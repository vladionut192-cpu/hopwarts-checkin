function hourglass(i,points,previous){
 // The same curve for every house, independent of rank and of changes to other teams.
 const level=n=>n<=0?0:Math.min(70,Math.max(5,Math.round(70*n/(n+120))))
 const height=level(points),old=level(previous??points),id='glass'+i
 const falling=points>previous&&points>0
 const glass='M23 17H97V34C97 70 65 72 64 92S97 117 97 150V166H23V150C23 117 57 112 56 92S23 70 23 34Z'
 return `<svg class="hourglass" aria-hidden="true" viewBox="0 0 120 184" style="--jewel:${magic.palette[i]}">
 <defs>
 <linearGradient id="${id}gold"><stop stop-color="#805125"/><stop offset=".18" stop-color="#ffe7a0"/><stop offset=".4" stop-color="#ae743e"/><stop offset=".72" stop-color="#ffdc89"/><stop offset="1" stop-color="#77451c"/></linearGradient>
 <linearGradient id="${id}shine"><stop stop-color="#acceee" stop-opacity=".35"/><stop offset=".2" stop-color="#c1e9ff" stop-opacity=".08"/><stop offset=".64" stop-color="#0d1433" stop-opacity=".3"/><stop offset=".87" stop-color="#bddbff" stop-opacity=".28"/><stop offset="1" stop-color="white" stop-opacity=".08"/></linearGradient>
 <pattern id="${id}gems" patternUnits="userSpaceOnUse" width="12" height="9" patternTransform="rotate(-8)">
 <path d="M0 4 3 0H9L12 4 6 9Z" fill="var(--jewel)"/><path d="m0 4 6 5-2-5 2-4H3Z" fill="#060716" opacity=".42"/><path d="M6 9 12 4H8Z" opacity=".6"/><path d="M4 4 6 0 8 4Z" fill="white" opacity=".75"/></pattern>
 <clipPath id="${id}mask"><path d="${glass}"/></clipPath>
 <g id="${id}rim" fill="url(#${id}gold)" stroke="#654011" stroke-width=".6">
 <rect x="6" y="5" width="108" height="9" rx="4"/><rect x="10" y="14" width="100" height="4" rx="2"/>
 <path d="M42 8 60 0 78 8 60 21Z"/><path d="M51 9 60 3 69 9 60 17Z" fill="var(--jewel)"/><path d="M51 9 60 3 57 10Z" fill="white"/>
 </g></defs>
 <g fill="url(#${id}gold)"><rect x="10" y="16" width="6" height="152"/><rect x="104" y="16" width="6" height="152"/>
 <path d="M13 68 19 92 13 116 7 92ZM107 68 113 92 107 116 101 92Z"/></g>
 <path d="${glass}" fill="#071328" stroke="#f8dfac" stroke-width="1.6"/>
 <g clip-path="url(#${id}mask)">
 <rect x="20" y="17" width="80" height="${75-height}" fill="url(#${id}gems)" opacity=".26" transform="translate(0 ${height})"/>
 <rect class="stones" x="20" y="166" width="80" height="70" fill="url(#${id}gems)" style="--from:-${old}px;--to:-${height}px"/>
 ${falling?'<path class="stream" d="M60 86v78" stroke="var(--jewel)" stroke-width="4" stroke-dasharray="4 7"/>':''}
 <path d="${glass}" fill="url(#${id}shine)"/>
 <path d="M30 23Q27 46 39 57M90 159Q93 139 80 125" fill="none" stroke="#fff" opacity=".67" stroke-width="3" stroke-linecap="round"/>
 </g>
 <use href="#${id}rim"/><use href="#${id}rim" transform="translate(0 184) scale(1 -1)"/>
 </svg>`
}
