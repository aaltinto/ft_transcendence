// login olduktan sonra gorecegi sayfa
import { navigateTo } from '../router';

export function HomePage(){
    const app = document.querySelector<HTMLDivElement>('#app')!;
    app.innerHTML = `
        <h1>HOME PAGE</h1>
        <p>SUCCESS LOGIN</p>
        <button id='logoutButton'>CLOSE</button>
        `;

    document.getElementById('logoutButton')?.addEventListener('click',()=>{
        localStorage.removeItem('authToken');
        navigateTo('/login');
    });
}