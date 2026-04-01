import type { Warning, PoisonAnalysis, TransactionDisplay } from '@/types';
import { useAddressBook } from '@/composables/useAddressBook';

function levenshteinDistance(a: string, b: string): number {
    const matrix: number[][] = [];
    for (let i = 0; i <= a.length; i++) {
        matrix[i] = [i];
    }
    for (let j = 0; j <= b.length; j++) {
        matrix[0][j] = j;
    }
    for (let i = 1; i <= a.length; i++) {
        for (let j = 1; j <= b.length; j++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            matrix[i][j] = Math.min(
                matrix[i - 1][j] + 1,
                matrix[i][j - 1] + 1,
                matrix[i - 1][j - 1] + cost,
            );
        }
    }
    return matrix[a.length][b.length];
}

function getDiffPositions(a: string, b: string): number[] {
    const positions: number[] = [];
    const maxLen = Math.max(a.length, b.length);
    for (let i = 0; i < maxLen; i++) {
        if (a[i] !== b[i]) positions.push(i);
    }
    return positions;
}

export function useAntiPoison() {
    const { getLabel } = useAddressBook();

    function analyze(
        address: string,
        transactions: TransactionDisplay[],
        contactAddresses: string[],
    ): PoisonAnalysis {
        const warnings: Warning[] = [];

        const knownAddresses = new Set([
            ...transactions.map((tx) => tx.address),
            ...contactAddresses,
        ]);

        const isInContacts = contactAddresses.includes(address);
        const isKnown = knownAddresses.has(address);

        // Check: new address
        if (!isKnown) {
            warnings.push({
                type: 'new_address',
                severity: 'info',
                message: 'Вы отправляете на новый адрес. Убедитесь, что адрес верный.',
            });
        }

        // Check: not in contacts
        if (!isInContacts) {
            warnings.push({
                type: 'not_in_contacts',
                severity: 'info',
                message: 'Адрес не в вашей адресной книге',
            });
        }

        // Check: similar addresses (Levenshtein)
        const allAddresses = [...new Set(transactions.map((tx) => tx.address))];
        for (const known of allAddresses) {
            if (known === address) continue;
            const dist = levenshteinDistance(address, known);
            if (dist > 0 && dist <= 4) {
                const label = getLabel(known);
                warnings.push({
                    type: 'similar_address',
                    severity: 'warning',
                    message: `Этот адрес похож на ${label ? label + ' — ' : ''}${known}`,
                    details: {
                        similarTo: known,
                        similarToLabel: label,
                        diffPositions: getDiffPositions(address, known),
                    },
                });
            }
        }

        // Check: micro-tx source
        const microTxSources = transactions
            .filter((tx) => tx.isMicroTransaction)
            .map((tx) => tx.address);

        if (microTxSources.includes(address)) {
            warnings.push({
                type: 'micro_tx_source',
                severity: 'danger',
                message: 'Этот адрес отправлял вам микро-транзакцию. Возможна подмена адреса!',
            });
        }

        // Determine risk level
        let riskLevel: PoisonAnalysis['riskLevel'] = 'none';
        if (warnings.some((w) => w.severity === 'danger')) {
            riskLevel = 'high';
        } else if (warnings.some((w) => w.severity === 'warning')) {
            riskLevel = 'medium';
        } else if (warnings.length > 0) {
            riskLevel = 'low';
        }

        return { warnings, riskLevel };
    }

    return { analyze, levenshteinDistance };
}
