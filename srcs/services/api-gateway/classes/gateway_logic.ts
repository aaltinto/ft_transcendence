export const serviceEndpoints = new Map([
    ['auth',    'http://auth:3001/'],
    ['user',    'http://user:3002/'],
    ['static',  'http://static:3003/'],
    ['game',    'http://game:3004/'],
    ['chat',    'http://chat:3005'],
]);

export const routesJWT = new Map([
	['/auth/profile', {jwt: false, }]
])

export default class gatewayClass {
	

};