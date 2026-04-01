import { TonClient } from '@ton/ton';

const tonClient = new TonClient({
    endpoint: 'https://testnet.toncenter.com/api/v2/jsonRPC',
});

export default tonClient;
