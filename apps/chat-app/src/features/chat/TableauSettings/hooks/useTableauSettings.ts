import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useDataEngine } from '@dhis2/app-runtime';

export interface TableauSettings {
    url: string;
    title: string;
}

const STORE_KEY = 'chatTableauSettings';
const QUERY_KEY = ['chat', 'tableauSettings'];

const readStore = async (dataEngine: ReturnType<typeof useDataEngine>): Promise<TableauSettings | null> => {
    try {
        const resp = await dataEngine.query({
            store: { resource: `dataStore/chat/${STORE_KEY}?encrypt=true` },
        });
        const d = resp.store as TableauSettings | null;
        if (!d?.url) return null;
        return { url: d.url, title: d.title ?? 'Dashboard' };
    } catch {
        return null;
    }
};

const writeStore = async (
    dataEngine: ReturnType<typeof useDataEngine>,
    settings: TableauSettings,
) => {
    try {
        // @ts-ignore
        await dataEngine.mutate({
            resource: `dataStore/chat/${STORE_KEY}`,
            type: 'update',
            data: settings,
        });
    } catch {
        await dataEngine.mutate({
            resource: `dataStore/chat/${STORE_KEY}`,
            type: 'create',
            data: settings,
        });
    }
};

export const useTableauSettings = () => {
    const dataEngine = useDataEngine();

    const query = useQuery<TableauSettings | null>({
        queryKey: QUERY_KEY,
        queryFn: () => readStore(dataEngine),
    });

    return {
        settings: query.data ?? null,
        isLoading: query.isLoading,
        isError: query.isError,
        error: query.error,
    };
};

export const useSaveTableauSettings = () => {
    const dataEngine = useDataEngine();
    const queryClient = useQueryClient();

    return useMutation<void, Error, TableauSettings>({
        mutationFn: (payload) => writeStore(dataEngine, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEY }),
    });
};
