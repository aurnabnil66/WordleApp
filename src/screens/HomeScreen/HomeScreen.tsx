import {FC, useState} from 'react';
import {Text, TouchableOpacity, View} from 'react-native';
import {ScrollView} from 'react-native-gesture-handler';
import {ActivityIndicator, MD2Colors} from 'react-native-paper';
import {Grid, Row} from 'react-native-easy-grid';

import CustomButton from '../../components/customButton/CustomButton';
import CustomSearchBox from '../../components/CustomSearchBox/CustomSearchBox';
import DictionaryAttribution from '../../components/DictionaryAttribution/DictionaryAttribution';
import {useSignedInUser} from '../../features/auth/AuthProvider';
import {
  MIN_SUGGESTION_LENGTH,
  useSpellingSuggestions,
  useWordLookup,
  useWordSuggestions,
} from '../../features/dictionary/hooks';
import type {WordEntry} from '../../features/dictionary/types';
import {wordKey} from '../../features/savedWords/firestoreMapping';
import {useSaveWord, useSavedWords} from '../../features/savedWords/hooks';
import {colors} from '../../theme/colors';
import {showErrorToast, showSuccessToast, showToast} from '../../utils/toast';
import styles from './style';

const linkTextStyle = {marginTop: 20, color: 'blue'} as const;

const HomeScreen: FC = () => {
  const user = useSignedInUser();
  const [searchQuery, setSearchQuery] = useState('');
  // The term the user last submitted; null shows the search form.
  const [submittedTerm, setSubmittedTerm] = useState<string | null>(null);

  const lookup = useWordLookup(submittedTerm);
  const notFound = lookup.isSuccess && lookup.data === null;
  const spelling = useSpellingSuggestions(submittedTerm, notFound);
  const suggestions = useWordSuggestions(
    submittedTerm === null ? searchQuery : '',
  );
  const {data: savedWords} = useSavedWords(user.uid);
  const saveWord = useSaveWord(user.uid);

  const searchFor = (word: string) => {
    const term = word.trim();
    if (!term) {
      showToast('Please enter a word');
      return;
    }
    setSearchQuery(term);
    setSubmittedTerm(term);
  };

  const handleSearchAgain = () => setSubmittedTerm(null);

  const handleSaveWord = (entry: WordEntry) => {
    const alreadySaved = savedWords.some(w => w.word === wordKey(entry.word));
    if (alreadySaved) {
      showToast(`"${entry.word}" is already in your saved words`);
      return;
    }
    saveWord.mutate(entry, {
      onSuccess: () => showSuccessToast(`"${entry.word}" saved to your words`),
      onError: () =>
        showErrorToast(
          `Couldn't save "${entry.word}". Check your connection and try again.`,
        ),
    });
  };

  const searchAnotherLink = (
    <TouchableOpacity
      onPress={handleSearchAgain}
      accessibilityRole="button"
      hitSlop={12}>
      <Text style={linkTextStyle}>Search another word</Text>
    </TouchableOpacity>
  );

  const renderResult = () => {
    if (lookup.isPending) {
      return (
        <ActivityIndicator
          animating={true}
          color={MD2Colors.red800}
          size="large"
          accessibilityLabel="Looking up word"
        />
      );
    }

    if (lookup.isError) {
      return (
        <View style={{alignItems: 'center', gap: 8}}>
          <Text style={{fontSize: 16, fontWeight: 'bold'}}>
            Couldn&apos;t look up &quot;{submittedTerm}&quot;
          </Text>
          <Text>Check your internet connection and try again.</Text>
          <View style={{flexDirection: 'row', gap: 24}}>
            <TouchableOpacity
              onPress={() => lookup.refetch()}
              accessibilityRole="button"
              hitSlop={12}>
              <Text style={linkTextStyle}>Try again</Text>
            </TouchableOpacity>
            {searchAnotherLink}
          </View>
        </View>
      );
    }

    if (!lookup.data) {
      const candidates = spelling.data ?? [];
      return (
        <View style={{alignItems: 'center', gap: 8, paddingHorizontal: 16}}>
          <Text style={{fontSize: 16, fontWeight: 'bold'}}>
            No definition found for &quot;{submittedTerm}&quot;
          </Text>
          {candidates.length > 0 ? (
            <View style={{alignItems: 'center'}}>
              <Text>Did you mean</Text>
              {candidates.map(word => (
                <TouchableOpacity
                  key={word}
                  onPress={() => searchFor(word)}
                  accessibilityRole="button"
                  accessibilityLabel={`Search for ${word}`}
                  style={{minHeight: 44, justifyContent: 'center'}}>
                  <Text style={{color: 'blue', fontSize: 16}}>{word}</Text>
                </TouchableOpacity>
              ))}
            </View>
          ) : (
            <Text>Check the spelling, or try another word.</Text>
          )}
          {searchAnotherLink}
        </View>
      );
    }

    const {entry, attribution} = lookup.data;
    const isSaved = savedWords.some(w => w.word === wordKey(entry.word));
    return (
      <ScrollView style={styles.scrollViewContainer}>
        <Text style={{fontSize: 20, fontWeight: 'bold'}}>{entry.word}</Text>
        {entry.phonetic ? (
          <Text style={{color: 'gray'}}>{entry.phonetic}</Text>
        ) : null}
        {entry.meanings.map((meaning, index) => (
          <View key={index} style={{marginVertical: 10}}>
            <Text style={{fontStyle: 'italic'}}>{meaning.partOfSpeech}</Text>
            {meaning.definitions.map((def, i) => (
              <Text key={i}>• {def.definition}</Text>
            ))}
          </View>
        ))}
        <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
          {searchAnotherLink}
          <TouchableOpacity
            onPress={() => handleSaveWord(entry)}
            disabled={isSaved || saveWord.isPending}
            accessibilityRole="button"
            accessibilityState={{
              disabled: isSaved || saveWord.isPending,
              busy: saveWord.isPending,
            }}
            hitSlop={12}>
            <Text style={[linkTextStyle, isSaved && {color: 'gray'}]}>
              {isSaved ? 'Saved' : saveWord.isPending ? 'Saving…' : 'Save word'}
            </Text>
          </TouchableOpacity>
        </View>
        <DictionaryAttribution attribution={attribution} />
      </ScrollView>
    );
  };

  const visibleSuggestions =
    searchQuery.trim().length >= MIN_SUGGESTION_LENGTH
      ? (suggestions.data ?? [])
      : [];

  return (
    <Grid style={styles.mainGridStyle}>
      <Row style={styles.firstRowContainer}>
        <Text style={{color: '#fff'}}>Welcome, {user.displayName ?? ''}</Text>
      </Row>
      <Row style={styles.secondRowContainer}>
        {submittedTerm !== null ? (
          renderResult()
        ) : (
          <View>
            <View style={styles.secondRowHeaderPosition}>
              <Text style={styles.secondRowHeaderText1}>
                Search for a Word Here
              </Text>
              <Text style={styles.secondRowHeaderText2}>
                Enter any word of your choice
              </Text>
            </View>

            <View>
              <CustomSearchBox
                mode="outlined"
                label="Search"
                placeholder="Search"
                value={searchQuery}
                onChangeText={setSearchQuery}
                onSubmitEditing={() => searchFor(searchQuery)}
              />
            </View>
            {visibleSuggestions.length > 0 ? (
              <View
                accessibilityRole="list"
                accessibilityLabel="Suggestions"
                style={{
                  marginTop: 4,
                  borderRadius: 8,
                  backgroundColor: colors.appBackground,
                  borderWidth: 1,
                  borderColor: '#e0e0e0',
                }}>
                {visibleSuggestions.map(word => (
                  <TouchableOpacity
                    key={word}
                    onPress={() => searchFor(word)}
                    accessibilityRole="button"
                    accessibilityLabel={`Search for ${word}`}
                    style={{
                      minHeight: 44,
                      justifyContent: 'center',
                      paddingHorizontal: 16,
                    }}>
                    <Text style={{fontSize: 16}}>{word}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : null}
            <View style={{marginTop: 20}}>
              <CustomButton
                text="Search"
                onPress={() => searchFor(searchQuery)}
              />
            </View>
          </View>
        )}
      </Row>
    </Grid>
  );
};

export default HomeScreen;
