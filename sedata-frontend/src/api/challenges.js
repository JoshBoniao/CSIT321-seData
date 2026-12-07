import { get } from './client.js'

export const getChallenges = () => get('/api/challenges/get')