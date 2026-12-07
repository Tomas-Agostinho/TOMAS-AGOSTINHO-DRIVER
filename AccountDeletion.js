import React, {useEffect, useRef, useState} from 'react';
import {Alert, StyleSheet, Text, TextInput, TouchableOpacity, View} from 'react-native';

const reasons = [
  ['not_needed', 'Já não preciso da aplicação'],
  ['experience', 'Não gostei da experiência'],
  ['expectations', 'A aplicação não correspondeu às minhas expectativas'],
  ['privacy', 'Quero proteger os meus dados'],
  ['stopped_driving', 'Deixei de fazer entregas'],
  ['other', 'Outro motivo'],
];

const statuses = {
  pending: 'Pedido recebido',
  reviewing: 'Em análise',
  approved: 'Aprovado. Aguarda a execução pela loja.',
  rejected: 'Pedido recusado',
};

export default function AccountDeletion({api, token, role}) {
  const [open, setOpen] = useState(false);
  const [record, setRecord] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const submitting = useRef(false);
  const endpoint = api + '/api/account-deletion';

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    setLoaded(false);
    setMessage('');
    fetch(endpoint, {signal: controller.signal, headers: {Authorization: 'Bearer ' + token}})
      .then(response => {
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then(data => {
        if (!controller.signal.aborted) {
          setRecord(data.request);
          setLoaded(true);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setMessage('Não foi possível consultar o pedido. Feche e tente novamente.');
      });
    return () => controller.abort();
  }, [open, endpoint, token]);

  async function send() {
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {Authorization: 'Bearer ' + token, 'Content-Type': 'application/json'},
        body: JSON.stringify({confirmed:true, reason, details}),
      });
      if (!response.ok) throw new Error();
      const data = await response.json();
      setRecord(data.request);
      setReason('');
      setDetails('');
    } catch {
      setMessage('Não foi possível enviar o pedido. Tente novamente.');
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return <View style={s.card}>
    <TouchableOpacity accessibilityRole="button" disabled={busy} onPress={() => setOpen(value => !value)}>
      <Text style={s.link}>{open ? 'Fechar pedido de eliminação' : 'Solicitar eliminação da conta'}</Text>
    </TouchableOpacity>
    {open && <>
      {record && loaded && <View>
        <Text style={s.bold}>{statuses[record.status]}</Text>
        {!!record.reply && <Text style={s.text}>{record.reply}</Text>}
      </View>}
      {loaded && (!record || record.status === 'rejected') && <>
        <Text style={s.text}>A loja analisa o pedido antes de eliminar a conta. Indicar um motivo é opcional.</Text>
        {reasons.filter(([key]) => key !== 'stopped_driving' || role === 'driver').map(([key,label]) =>
          <TouchableOpacity key={key} accessibilityRole="radio" accessibilityState={{checked:reason === key}}
            disabled={busy} onPress={() => setReason(value => value === key ? '' : key)}>
            <Text style={s.text}>{reason === key ? '◉ ' : '○ '}{label}</Text>
          </TouchableOpacity>)}
        <TextInput accessibilityLabel="Comentário opcional" placeholder="Comentário opcional" maxLength={500}
          multiline editable={!busy} value={details} onChangeText={setDetails} style={s.input} />
        <TouchableOpacity accessibilityRole="button" disabled={busy} style={s.action} onPress={() =>
          Alert.alert('Enviar pedido de eliminação?', 'O pedido será enviado à loja para análise.', [
            {text:'Voltar', style:'cancel'}, {text:'Enviar pedido', onPress:send},
          ])}>
          <Text style={s.actionText}>{busy ? 'A enviar…' : 'Enviar pedido'}</Text>
        </TouchableOpacity>
      </>}
      {!!message && <Text accessibilityLiveRegion="polite" style={s.text}>{message}</Text>}
    </>}
  </View>;
}

const s = StyleSheet.create({
  card:{backgroundColor:'#fff',borderRadius:14,borderWidth:1,borderColor:'#d8e6dc',padding:14,marginVertical:10},
  link:{color:'#8b291f',fontWeight:'800',paddingVertical:8},
  bold:{color:'#164833',fontWeight:'800',marginVertical:6},
  text:{color:'#263a30',paddingVertical:6},
  input:{minHeight:80,borderColor:'#b8ccbf',borderWidth:1,borderRadius:8,padding:10,color:'#263a30',marginVertical:8},
  action:{backgroundColor:'#8b291f',borderRadius:8,padding:12,alignItems:'center'},
  actionText:{color:'#fff',fontWeight:'800'},
});
