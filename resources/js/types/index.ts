export interface StoredWallet {
    mnemonic: string[];
    address: string;
    publicKey: string;
}

export interface TransactionDisplay {
    hash: string;
    timestamp: number;
    direction: 'in' | 'out';
    amount: string;
    address: string;
    addressLabel?: string;
    isMicroTransaction: boolean;
    comment?: string;
}

export interface Contact {
    address: string;
    label: string;
    addedAt: number;
}

export interface Warning {
    type: 'new_address' | 'similar_address' | 'micro_tx_source' | 'not_in_contacts';
    severity: 'info' | 'warning' | 'danger';
    message: string;
    details?: {
        similarTo?: string;
        similarToLabel?: string;
        diffPositions?: number[];
    };
}

export interface PoisonAnalysis {
    warnings: Warning[];
    riskLevel: 'none' | 'low' | 'medium' | 'high';
}
