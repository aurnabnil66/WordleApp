import {FC} from 'react';
import {ActivityIndicator, Text, TouchableOpacity, View} from 'react-native';
import {FlatList} from 'react-native-gesture-handler';

import type {SavedWord} from '../../db/schema';
import {useSignedInUser} from '../../features/auth/AuthProvider';
import {
  useRemoveWord,
  useSavedWords,
  useSavedWordsSync,
} from '../../features/savedWords/hooks';
import {showErrorToast} from '../../utils/toast';

const SavedWords: FC = () => {
  const user = useSignedInUser();
  // Rows come from SQLite and update live; the sync pulls Firestore into it.
  // `updatedAt` stays undefined until SQLite has answered the first time, so
  // an empty list before then means "not loaded yet", not "no words".
  const {data: savedWords, updatedAt} = useSavedWords(user.uid);
  const hasLoadedLocal = updatedAt !== undefined;
  const sync = useSavedWordsSync(user.uid);
  const removeWord = useRemoveWord(user.uid);

  const handleRemoveWord = (row: SavedWord) => {
    removeWord.mutate(row, {
      onError: () =>
        showErrorToast(
          `Couldn't delete "${row.word}". Check your connection and try again.`,
        ),
    });
  };

  // Only block the screen on the very first load with nothing local to show.
  if (!hasLoadedLocal || (savedWords.length === 0 && sync.isPending)) {
    return (
      <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
        <ActivityIndicator size="large" color="blue" />
        <Text style={{marginTop: 10}}>Loading saved words...</Text>
      </View>
    );
  }

  if (savedWords.length === 0) {
    return (
      <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
        <Text style={{fontSize: 16, color: 'gray'}}>No saved words yet</Text>
        <Text style={{fontSize: 12, color: 'gray'}}>
          Start searching for words to save them!
        </Text>
        {sync.isError ? (
          <TouchableOpacity
            onPress={() => sync.refetch()}
            accessibilityRole="button"
            hitSlop={12}>
            <Text style={{marginTop: 16, color: 'blue'}}>
              Couldn&apos;t load your words. Try again
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>
    );
  }

  return (
    <View style={{flex: 1, alignItems: 'center', paddingTop: 20}}>
      <Text style={{fontSize: 18, fontWeight: 'bold', marginBottom: 10}}>
        My Saved Words
      </Text>
      <FlatList
        style={{width: '90%'}}
        data={savedWords}
        keyExtractor={item => item.word}
        refreshing={sync.isRefetching}
        onRefresh={() => sync.refetch()}
        renderItem={({item}) => (
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              paddingVertical: 10,
              paddingHorizontal: 15,
              marginVertical: 5,
              backgroundColor: '#f5f5f5',
              borderRadius: 8,
            }}>
            <View style={{flex: 1}}>
              <Text style={{fontWeight: 'bold', fontSize: 16, color: 'blue'}}>
                {item.word}
              </Text>
              {item.phonetic ? (
                <Text style={{fontSize: 12, color: 'gray', marginTop: 2}}>
                  {item.phonetic}
                </Text>
              ) : (
                <Text style={{fontSize: 12, color: 'gray', marginTop: 2}}>
                  Phonetic not found
                </Text>
              )}
            </View>
            <TouchableOpacity
              onPress={() => handleRemoveWord(item)}
              accessibilityRole="button"
              accessibilityLabel={`Delete ${item.word}`}
              hitSlop={8}
              style={{
                backgroundColor: '#ff4444',
                paddingHorizontal: 12,
                paddingVertical: 6,
                borderRadius: 5,
                alignSelf: 'center',
              }}>
              <Text style={{fontWeight: 'bold', fontSize: 14, color: 'white'}}>
                Delete
              </Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
};

export default SavedWords;
