async function callApi(path, method = 'GET', body = null) {
    const token = localStorage.getItem('token');
    const headers = {};

    if (token) {
        headers['X-Auth-Token'] = token;
    }

    const options = {
        method: method,
        headers: headers
    };

    if (body instanceof FormData) {
        options.body = body;
    } else if (body !== null) {
        headers['Content-Type'] = 'application/json';
        options.body = JSON.stringify(body);
    }

    try {
        const response = await fetch(API_URL + path, options);
        
        let result;

        try {
            result = await response.json();
        } catch (error) {
            throw new Error('Respons server tidak valid. Periksa file PHP.');
        }

        if (response.status === 401) {
            localStorage.removeItem('token');

            if (!location.pathname.endsWith('login.html') &&
                !location.pathname.endsWith('register.html')) {
                location.href = 'login.html';
            }
        }

        return result;
    } catch (error) {
        throw new Error('Tidak dapat terhubung ke server. Periksa koneksi atau alamat API.');
    }
}
