export default class token {

    setToken(token: string) {
        sessionStorage.setItem('accessToken', token);
    }

    removeToken() {
        sessionStorage.removeItem('accessToken');
    }

    // If refresh token returns false user should force to logout 
    async refreshToken() {
        const response = await fetch(`https://localhost:8443/auth/refresh`);
        if (response.ok) {
            try {
                const responseText = await response.text();
                const data = JSON.parse(responseText) as {success: boolean, accessToken?: string, user?: {username: string, id: string}, error?: string} ;
                if (data.success && data.accessToken && data.user) {
                    const token = data.accessToken as string;
                    sessionStorage.setItem("username", data.user.username);
                    sessionStorage.setItem("id", data.user.id);
                    this.setToken(token);
                    return { success: true, user: data.user, error: null};
                } else {
                    return {success: false, user: null, error: data.error};
                }
            } catch (err) {
                return {success: false, user: null, error: `Invalid response ${err}`};
            }
        }
        return {success: false, user: null, error: "Server error"};
    }

    getToken() {
        return sessionStorage.getItem('accessToken');
    }
}