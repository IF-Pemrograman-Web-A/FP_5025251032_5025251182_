async function callApi(path, method = 'GET', body = null) {
    const headers = {};
    const token = localStorage.getItem('token');

    if (token) {
        headers['X-Auth-Token'] = token;
    }

    let dataToSend = body;

    if (body && !(body instanceof FormData)) {
        headers['Content-Type'] = 'application/json';
        dataToSend = JSON.stringify(body);
    }

    try {
        const response = await fetch(API_URL + path, {
            method: method,
            headers: headers,
            body: dataToSend
        });

        const result = await response.json();

        if (response.status === 401 && token) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = 'login.html';
        }

        return result;
    } catch (error) {
        return {
            success: false,
            message: 'Tidak dapat terhubung ke server. Periksa koneksi dan alamat API.',
            data: null
        };
    }
}