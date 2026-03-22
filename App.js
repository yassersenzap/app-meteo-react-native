import React, { useState, useEffect } from 'react';
import {
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Alert
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

export default function App() {
  const [ville, setVille] = useState('Paris');
  const [meteo, setMeteo] = useState(null);
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState(null);
  const [historique, setHistorique] = useState([]);

  const ajouterHistorique = (villeRecherchee) => {
    const villeNettoyee = villeRecherchee.trim();
    if (!villeNettoyee) return;

    setHistorique((prev) => {
      const sansDoublons = prev.filter(
        (item) => item.toLowerCase() !== villeNettoyee.toLowerCase()
      );

      return [villeNettoyee, ...sansDoublons].slice(0, 5);
    });
  };

  const getWeatherEmoji = (description = '') => {
    const desc = description.toLowerCase();

    if (desc.includes('sun') || desc.includes('clear')) return '☀';
    if (desc.includes('cloud') || desc.includes('overcast')) return '☁';
    if (desc.includes('rain') || desc.includes('drizzle')) return '🌧';
    if (desc.includes('snow') || desc.includes('ice')) return '❄';
    if (desc.includes('thunder') || desc.includes('storm')) return '⛈';
    if (desc.includes('mist') || desc.includes('fog')) return '🌫';

    return '⛅';
  };

  const getBackgroundGradient = () => {
    const temperature = parseFloat(meteo?.current_condition?.[0]?.temp_C);

    if (Number.isNaN(temperature)) {
      return ['#0F172A', '#1E293B'];
    }

    if (temperature < 10) {
      return ['#0EA5E9', '#1D4ED8'];
    }

    if (temperature > 25) {
      return ['#F97316', '#DC2626'];
    }

    return ['#0F172A', '#1E293B'];
  };

  const chargerMeteo = async (villeParam = ville) => {
    const villeRecherchee = villeParam.trim();

    if (!villeRecherchee) {
      Alert.alert('Erreur', 'Veuillez saisir une ville');
      return;
    }

    setChargement(true);
    setErreur(null);

    try {
      const url = `https://wttr.in/${encodeURIComponent(villeRecherchee)}?format=j1`;
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Erreur HTTP ${response.status}`);
      }

      const data = await response.json();

      if (!data?.current_condition?.[0] || !data?.weather) {
        throw new Error('Réponse API invalide');
      }

      setMeteo(data);
      setVille(villeRecherchee);
      ajouterHistorique(villeRecherchee);
    } catch (e) {
      setErreur('Impossible de récupérer la météo.');
      setMeteo(null);
    } finally {
      setChargement(false);
    }
  };

  useEffect(() => {
    chargerMeteo('Paris');
  }, []);

  return (
    <LinearGradient colors={getBackgroundGradient()} style={styles.gradient}>
      <ScrollView contentContainerStyle={styles.ecran}>
        <Text style={styles.titre}>Application Météo</Text>

        <TextInput
          style={styles.input}
          placeholder="Entrez une ville"
          placeholderTextColor="#94A3B8"
          value={ville}
          onChangeText={setVille}
          onSubmitEditing={() => chargerMeteo()}
        />

        <TouchableOpacity style={styles.bouton} onPress={() => chargerMeteo()}>
          <Text style={styles.texteBouton}>Rechercher</Text>
        </TouchableOpacity>

        {chargement && (
          <ActivityIndicator
            size="large"
            color="#FFFFFF"
            style={styles.loader}
          />
        )}

        {erreur && <Text style={styles.erreur}>{erreur}</Text>}

        {meteo && !chargement && (
          <>
            <View style={styles.carte}>
              <Text style={styles.ville}>{ville}</Text>

              <Text style={styles.emoji}>
                {getWeatherEmoji(
                  meteo.current_condition[0].weatherDesc[0].value
                )}
              </Text>

              <Text style={styles.temperature}>
                {meteo.current_condition[0].temp_C}°C
              </Text>

              <Text style={styles.description}>
                {meteo.current_condition[0].weatherDesc[0].value}
              </Text>

              <Text style={styles.info}>
                Humidité : {meteo.current_condition[0].humidity}%
              </Text>

              <Text style={styles.info}>
                Vent : {meteo.current_condition[0].windspeedKmph} km/h
              </Text>

              <Text style={styles.info}>
                Prévision demain : {meteo.weather[1]?.maxtempC ?? 'N/A'}°C max
              </Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitre}>Prévisions sur 3 jours</Text>

              {meteo.weather.slice(0, 3).map((jour, index) => (
                <View key={jour.date} style={styles.previsionCarte}>
                  <Text style={styles.previsionJour}>
                    {index === 0
                      ? "Aujourd'hui"
                      : index === 1
                      ? 'Demain'
                      : 'Après-demain'}
                  </Text>

                  <Text style={styles.previsionTexte}>
                    {jour.hourly?.[4]?.weatherDesc?.[0]?.value ||
                      jour.hourly?.[0]?.weatherDesc?.[0]?.value ||
                      'Description indisponible'}
                  </Text>

                  <Text style={styles.previsionTexte}>
                    Min : {jour.mintempC}°C
                  </Text>

                  <Text style={styles.previsionTexte}>
                    Max : {jour.maxtempC}°C
                  </Text>
                </View>
              ))}
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitre}>Historique des recherches</Text>

              <View style={styles.historiqueContainer}>
                {historique.map((item, index) => (
                  <TouchableOpacity
                    key={`${item}-${index}`}
                    style={styles.historiqueItem}
                    onPress={() => chargerMeteo(item)}
                  >
                    <Text style={styles.historiqueTexte}>{item}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1
  },
  ecran: {
    flexGrow: 1,
    padding: 20
  },
  titre: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginTop: 60,
    marginBottom: 24
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    marginBottom: 16
  },
  bouton: {
    backgroundColor: '#2563EB',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center'
  },
  texteBouton: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold'
  },
  loader: {
    marginTop: 24
  },
  erreur: {
    marginTop: 20,
    color: '#FCA5A5',
    fontSize: 16,
    textAlign: 'center'
  },
  carte: {
    marginTop: 24,
    backgroundColor: 'rgba(30, 41, 59, 0.92)',
    borderRadius: 16,
    padding: 20
  },
  ville: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10
  },
  emoji: {
    fontSize: 52,
    textAlign: 'center',
    marginBottom: 10
  },
  temperature: {
    color: '#FFFFFF',
    fontSize: 42,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10
  },
  description: {
    color: '#CBD5E1',
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 16
  },
  info: {
    color: '#E2E8F0',
    fontSize: 16,
    marginBottom: 8
  },
  section: {
    marginTop: 24
  },
  sectionTitre: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16
  },
  previsionCarte: {
    backgroundColor: 'rgba(30, 41, 59, 0.92)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12
  },
  previsionJour: {
    color: '#93C5FD',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8
  },
  previsionTexte: {
    color: '#E2E8F0',
    fontSize: 15,
    marginBottom: 4
  },
  historiqueContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center'
  },
  historiqueItem: {
    backgroundColor: 'rgba(37, 99, 235, 0.9)',
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 16,
    margin: 6
  },
  historiqueTexte: {
    color: '#FFFFFF',
    fontWeight: 'bold'
  }
});