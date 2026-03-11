import deployment from './abi/deployment.json';
import VotingFactoryABI from './abi/VotingFactory.json';
import ElectionABI from './abi/Election.json';

export const FACTORY_ADDRESS = deployment.factoryAddress;

export const FACTORY_ABI = VotingFactoryABI.abi;
export const ELECTION_ABI = ElectionABI.abi;

export const HARDHAT_CHAIN_ID = '0x7a69'; // 31337 in hex
export const HARDHAT_NETWORK = {
  chainId: HARDHAT_CHAIN_ID,
  chainName: 'Hardhat Localhost',
  rpcUrls: ['http://127.0.0.1:8545'],
  nativeCurrency: {
    name: 'Ether',
    symbol: 'ETH',
    decimals: 18,
  },
};

export const ELECTION_STATES = ['Created', 'Voting', 'Ended'];
